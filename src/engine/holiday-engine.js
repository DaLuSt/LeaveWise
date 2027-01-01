/**
 * Holiday engine.
 *
 * Resolves country holidays for one or more calendar years into normalized,
 * fully configured holiday data. Applies:
 * - per-holiday user overrides (settings.holidayOverrides),
 * - the Liberation Day yearly policy,
 * - regional holiday selection,
 * - user-defined custom holidays.
 *
 * The engine is country-agnostic: it consumes the country registry and never
 * contains country-specific rules itself.
 */

import { getHolidaysForYear, getRegionalHolidaysForYear } from '../countries/registry.js';
import { getYear, eachDayInRange } from './date-utils.js';

/**
 * Resolve the final non-working status of a holiday.
 * Precedence: user override > policy-driven default > module default.
 * @param {Object} holiday
 * @param {Object} settings
 * @returns {boolean}
 */
function resolveNonWorking(holiday, settings) {
  const overrides = settings.holidayOverrides || {};
  if (Object.prototype.hasOwnProperty.call(overrides, holiday.id)) {
    return Boolean(overrides[holiday.id].nonWorking);
  }
  return Boolean(holiday.defaultNonWorking);
}

/**
 * Resolve all holidays for a single calendar year.
 * @param {string} countryCode
 * @param {number} year
 * @param {Object} settings application settings
 * @returns {import('../countries/shared/holiday-schema.js').Holiday[]}
 */
export function resolveHolidaysForYear(countryCode, year, settings = {}) {
  const base = getHolidaysForYear(countryCode, year, settings).map((holiday) => ({
    ...holiday,
    isNonWorking: resolveNonWorking(holiday, settings),
  }));

  // Regional holidays can be enabled individually (settings.regionalHolidays),
  // independent of a selected region. Ones already present in the base list
  // (via settings.region) are deduplicated by id and by date + name.
  const regionalEnabled = settings.regionalHolidays || {};
  const baseKeys = new Set(base.map((holiday) => holiday.id));
  const baseDateNames = new Set(base.map((holiday) => `${holiday.date}|${holiday.nameKey}`));
  const regionalResolved = getRegionalHolidaysForYear(countryCode, year)
    .filter((holiday) => regionalEnabled[holiday.id] === true)
    .filter((holiday) => !baseKeys.has(holiday.id) && !baseDateNames.has(`${holiday.date}|${holiday.nameKey}`))
    .map((holiday) => ({
      ...holiday,
      isNonWorking: resolveNonWorking(holiday, settings),
    }));

  const custom = (settings.customHolidays || [])
    .filter((holiday) => getYear(holiday.date) === year)
    .map((holiday) => ({
      countryCode,
      category: 'CUSTOM',
      official: false,
      regions: ['*'],
      defaultNonWorking: Boolean(holiday.isNonWorking),
      ...holiday,
      isNonWorking: Boolean(holiday.isNonWorking),
    }));

  // Employer-specific days off use the EMPLOYER category from the shared
  // holiday schema; they behave like other configured non-working days.
  const employer = (settings.employerHolidays || [])
    .filter((holiday) => getYear(holiday.date) === year)
    .map((holiday) => ({
      countryCode,
      category: 'EMPLOYER',
      official: false,
      regions: ['*'],
      defaultNonWorking: Boolean(holiday.isNonWorking),
      ...holiday,
      isNonWorking: Boolean(holiday.isNonWorking),
    }));

  return [...base, ...regionalResolved, ...custom, ...employer];
}

/**
 * Resolve holidays for an arbitrary date range (may cross year boundaries).
 * @param {string} countryCode
 * @param {string} startISO
 * @param {string} endISO
 * @param {Object} settings
 * @returns {import('../countries/shared/holiday-schema.js').Holiday[]}
 */
export function resolveHolidaysForRange(countryCode, startISO, endISO, settings = {}) {
  const startYear = getYear(startISO);
  const endYear = getYear(endISO);
  const holidays = [];
  for (let year = startYear; year <= endYear; year += 1) {
    holidays.push(...resolveHolidaysForYear(countryCode, year, settings));
  }
  return holidays;
}

/**
 * Index holidays by ISO date.
 * @param {import('../countries/shared/holiday-schema.js').Holiday[]} holidays
 * @returns {Map<string, import('../countries/shared/holiday-schema.js').Holiday[]>}
 */
export function indexHolidaysByDate(holidays) {
  const map = new Map();
  for (const holiday of holidays) {
    if (!map.has(holiday.date)) {
      map.set(holiday.date, []);
    }
    map.get(holiday.date).push(holiday);
  }
  return map;
}

/**
 * Build a holidaysByDate map for a date range, including custom holidays
 * from application state (state.customHolidays).
 * @param {string} countryCode
 * @param {string} startISO
 * @param {string} endISO
 * @param {Object} state application state
 * @returns {Map<string, import('../countries/shared/holiday-schema.js').Holiday[]>}
 */
export function buildHolidaysByDate(countryCode, startISO, endISO, state) {
  const settings = {
    ...state.settings,
    customHolidays: state.customHolidays || [],
    employerHolidays: state.employerHolidays || [],
  };
  const holidays = resolveHolidaysForRange(countryCode, startISO, endISO, settings);
  return indexHolidaysByDate(holidays);
}

/**
 * @param {string} iso
 * @param {Map} holidaysByDate
 * @returns {boolean} true when an official/public holiday exists on the date
 */
export function isPublicHoliday(iso, holidaysByDate) {
  return holidaysByDate.has(iso);
}

/**
 * @param {string} iso
 * @param {Map} holidaysByDate
 * @returns {boolean} true when a holiday configured as non-working exists
 */
export function isNonWorkingHoliday(iso, holidaysByDate) {
  const holidays = holidaysByDate.get(iso);
  return Boolean(holidays && holidays.some((holiday) => holiday.isNonWorking));
}

/**
 * @param {string} iso
 * @param {Map} holidaysByDate
 * @returns {import('../countries/shared/holiday-schema.js').Holiday|null} first non-working holiday, if any
 */
export function getNonWorkingHoliday(iso, holidaysByDate) {
  const holidays = holidaysByDate.get(iso);
  if (!holidays) return null;
  return holidays.find((holiday) => holiday.isNonWorking) || holidays[0] || null;
}

// Re-exported for convenience of consumers building multi-year contexts.
export { eachDayInRange };
