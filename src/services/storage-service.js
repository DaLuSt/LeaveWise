/**
 * Storage service.
 *
 * Versioned LocalStorage persistence with safe migration, graceful handling of
 * corrupted data (a raw backup is always preserved - user data is never
 * silently deleted) and validated JSON import/export.
 */

import { APPLICATION_CONFIG } from '../app/application-config.js';
import { isValidISODate, compareDates, eachDayInRange } from '../engine/date-utils.js';
import { BookingType } from '../engine/working-day-engine.js';
import { LiberationPolicyType, DEFAULT_LIBERATION_POLICY } from '../countries/nl/rules.js';
import { isLanguageSupported } from '../i18n/locale-config.js';
import { isCountrySupported } from '../countries/registry.js';
import { validatePlanningPreferences } from '../engine/planning-preferences.js';

const STORAGE_KEY = APPLICATION_CONFIG.storageKey;
const CORRUPTED_BACKUP_KEY = APPLICATION_CONFIG.corruptedBackupKey;
export const STORAGE_VERSION = APPLICATION_CONFIG.storageVersion;

/** @returns {Object} a fresh default state */
export function createDefaultState(now = new Date()) {
  return {
    version: STORAGE_VERSION,
    settings: {
      language: APPLICATION_CONFIG.defaultLanguage,
      country: APPLICATION_CONFIG.defaultCountryCode,
      region: '',
      year: now.getFullYear(),
      theme: APPLICATION_CONFIG.defaultTheme,
      annualLeaveAllowance: APPLICATION_CONFIG.defaultAnnualLeaveAllowance,
      alreadyUsedDays: 0,
      workingDays: [...APPLICATION_CONFIG.defaultWorkingDays],
      // Contracted work hours per ISO weekday; missing weekdays default to 8
      // hours on scheduled working days.
      workHours: {},
      holidayOverrides: {},
      liberationDayPolicy: { ...DEFAULT_LIBERATION_POLICY, years: [] },
      regionalHolidays: {},
      optimization: { priority: 'BALANCED', preferredMonths: [], preferredPeriods: [] },
    },
    bookings: [],
    customHolidays: [],
    employerHolidays: [],
    customNonWorkingDays: [],
    rejectedRecommendations: [],
  };
}

/**
 * Migrate any older state shape to the current version.
 * @param {Object} data
 * @returns {Object}
 * @throws {Error} for unsupported future versions
 */
export function migrateState(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('State must be an object');
  }
  const version = Number.isInteger(data.version) ? data.version : 0;
  if (version > STORAGE_VERSION) {
    throw new Error(`State version ${version} is newer than supported version ${STORAGE_VERSION}`);
  }
  if (version === STORAGE_VERSION) {
    return data;
  }
  // Migration path 0 -> 1: unversioned early drafts get defaults for any
  // missing fields.
  const defaults = createDefaultState();
  return {
    ...defaults,
    ...data,
    version: STORAGE_VERSION,
    settings: {
      ...defaults.settings,
      ...(data.settings || {}),
      optimization: {
        ...defaults.settings.optimization,
        ...((data.settings || {}).optimization || {}),
      },
    },
  };
}

/**
 * Validate a state object. Returns a list of human-readable error messages;
 * an empty list means valid.
 * @param {Object} state
 * @returns {string[]} errors
 */
export function validateState(state) {
  const errors = [];
  if (!state || typeof state !== 'object') return ['state must be an object'];
  if (!Number.isInteger(state.version) || state.version !== STORAGE_VERSION) {
    errors.push(`invalid version: ${state.version}`);
  }
  const settings = state.settings;
  if (!settings || typeof settings !== 'object') {
    errors.push('settings must be an object');
    return errors;
  }
  if (!isLanguageSupported(settings.language)) errors.push(`invalid language: ${settings.language}`);
  if (!isCountrySupported(settings.country)) errors.push(`invalid country: ${settings.country}`);
  if (!Number.isInteger(settings.year) || settings.year < 1900 || settings.year > 2200) {
    errors.push(`invalid year: ${settings.year}`);
  }
  if (typeof settings.annualLeaveAllowance !== 'number' || settings.annualLeaveAllowance < 0) {
    errors.push('invalid annualLeaveAllowance');
  }
  if (typeof settings.alreadyUsedDays !== 'number' || settings.alreadyUsedDays < 0) {
    errors.push('invalid alreadyUsedDays');
  }
  if (
    !Array.isArray(settings.workingDays) ||
    settings.workingDays.length === 0 ||
    settings.workingDays.some((day) => !Number.isInteger(day) || day < 1 || day > 7)
  ) {
    errors.push('invalid workingDays');
  }
  const policy = settings.liberationDayPolicy;
  if (policy && !Object.values(LiberationPolicyType).includes(policy.type)) {
    errors.push(`invalid liberationDayPolicy type: ${policy && policy.type}`);
  }
  if (settings.workHours !== undefined) {
    if (!settings.workHours || typeof settings.workHours !== 'object' || Array.isArray(settings.workHours)) {
      errors.push('invalid workHours');
    } else {
      for (const [day, hours] of Object.entries(settings.workHours)) {
        const weekday = Number(day);
        if (!Number.isInteger(weekday) || weekday < 1 || weekday > 7) errors.push(`invalid workHours weekday: ${day}`);
        if (typeof hours !== 'number' || !Number.isFinite(hours) || hours < 0) {
          errors.push(`invalid workHours for weekday ${day}`);
        }
      }
    }
  }
  if (settings.optimization !== undefined) {
    if (!settings.optimization || typeof settings.optimization !== 'object' || Array.isArray(settings.optimization)) {
      errors.push('invalid optimization');
    } else {
      errors.push(...validatePlanningPreferences(settings.optimization));
    }
  }
  if (!Array.isArray(state.bookings)) {
    errors.push('bookings must be an array');
  } else {
    for (const booking of state.bookings) {
      errors.push(...validateBooking(booking).map((error) => `booking: ${error}`));
    }
  }
  if (!Array.isArray(state.customHolidays)) {
    errors.push('customHolidays must be an array');
  } else {
    for (const holiday of state.customHolidays) {
      if (!holiday || !isValidISODate(holiday.date) || typeof holiday.name !== 'string' || !holiday.name) {
        errors.push('customHolidays: invalid entry');
      }
    }
  }
  if (state.employerHolidays !== undefined) {
    if (!Array.isArray(state.employerHolidays)) {
      errors.push('employerHolidays must be an array');
    } else {
      for (const holiday of state.employerHolidays) {
        if (!holiday || typeof holiday !== 'object' || !isValidISODate(holiday.date) || typeof holiday.name !== 'string' || !holiday.name) {
          errors.push('employerHolidays: invalid entry');
        }
      }
    }
  }
  if (!Array.isArray(state.customNonWorkingDays)) {
    errors.push('customNonWorkingDays must be an array');
  } else {
    for (const date of state.customNonWorkingDays) {
      if (!isValidISODate(date)) errors.push(`customNonWorkingDays: invalid date ${date}`);
    }
  }
  if (!Array.isArray(state.rejectedRecommendations)) {
    errors.push('rejectedRecommendations must be an array');
  }
  return errors;
}

/**
 * Validate a single booking.
 * @param {Object} booking
 * @returns {string[]} errors (empty when valid)
 */
export function validateBooking(booking) {
  const errors = [];
  if (!booking || typeof booking !== 'object') return ['booking must be an object'];
  if (!isValidISODate(booking.startDate)) errors.push(`invalid startDate: ${booking.startDate}`);
  if (!isValidISODate(booking.endDate)) errors.push(`invalid endDate: ${booking.endDate}`);
  if (isValidISODate(booking.startDate) && isValidISODate(booking.endDate)) {
    if (compareDates(booking.startDate, booking.endDate) > 0) errors.push('endDate before startDate');
  }
  const type = booking.type || BookingType.FULL;
  if (!Object.values(BookingType).includes(type)) errors.push(`invalid type: ${type}`);
  if (booking.note !== undefined && typeof booking.note !== 'string') errors.push('invalid note');
  if (booking.hours !== undefined && booking.hours !== null) {
    if (typeof booking.hours !== 'number' || !Number.isFinite(booking.hours) || booking.hours <= 0) {
      errors.push(`invalid hours: ${booking.hours}`);
    } else if (isValidISODate(booking.startDate) && isValidISODate(booking.endDate) && booking.startDate !== booking.endDate) {
      errors.push('hours booking must be a single day');
    }
  }
  return errors;
}

function resolveStorage(storage) {
  if (storage) return storage;
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

/**
 * Load state from storage.
 * @param {Storage} [storage] defaults to globalThis.localStorage
 * @returns {{state: Object, recovered: boolean, error?: string}}
 */
export function loadState(storage) {
  const target = resolveStorage(storage);
  if (!target) {
    return { state: createDefaultState(), recovered: false, error: 'localStorageUnavailable' };
  }
  let raw = null;
  try {
    raw = target.getItem(STORAGE_KEY);
  } catch (error) {
    return { state: createDefaultState(), recovered: false, error: String(error) };
  }
  if (!raw) {
    return { state: createDefaultState(), recovered: false };
  }
  try {
    const state = migrateState(JSON.parse(raw));
    const errors = validateState(state);
    if (errors.length > 0) {
      throw new Error(errors.join('; '));
    }
    return { state, recovered: false };
  } catch (error) {
    // Preserve the corrupted raw data under a separate key; never silently
    // delete user data.
    try {
      target.setItem(CORRUPTED_BACKUP_KEY, raw);
    } catch {
      // Best effort backup; loading continues with defaults either way.
    }
    return { state: createDefaultState(), recovered: true, error: error.message };
  }
}

/** @param {Object} state @param {Storage} [storage] */
export function saveState(state, storage) {
  const target = resolveStorage(storage);
  if (!target) throw new Error('localStorageUnavailable');
  const errors = validateState(state);
  if (errors.length > 0) {
    throw new Error(`Refusing to save invalid state: ${errors.join('; ')}`);
  }
  target.setItem(STORAGE_KEY, JSON.stringify(state));
}

/** @param {Storage} [storage] */
export function resetState(storage) {
  const target = resolveStorage(storage);
  if (target) target.removeItem(STORAGE_KEY);
}

/** @param {Object} state @returns {string} pretty JSON backup */
export function exportJSON(state) {
  return JSON.stringify(state, null, 2);
}

/**
 * Parse and validate an imported JSON backup.
 * @param {string} text
 * @returns {Object} validated state
 * @throws {Error} when the import is invalid
 */
export function parseImport(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('importInvalid: file is not valid JSON');
  }
  const state = migrateState(parsed);
  const errors = validateState(state);
  if (errors.length > 0) {
    throw new Error(`importInvalid: ${errors.join('; ')}`);
  }
  return state;
}

/**
 * Number of leave days consumed by a booking (full = 1, half = 0.5 per day).
 * Hour-based bookings are converted with the weekday's work hours (default 8).
 * @param {Object} booking
 * @param {number} [workHours] contracted hours for a full day
 */
export function bookingLeaveValue(booking, workHours = 8) {
  const portion =
    booking.hours !== undefined && booking.hours !== null
      ? workHours > 0
        ? Math.min(1, booking.hours / workHours)
        : 0
      : booking.type === BookingType.FULL
        ? 1
        : 0.5;
  return eachDayInRange(booking.startDate, booking.endDate).length * portion;
}
