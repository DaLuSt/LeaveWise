/**
 * Plan share service: portable JSON plans to share vacation plans with others.
 *
 * A shared plan contains the bookings plus the scheduling context they were
 * made with (country, region, working days and work hours). Importing a plan
 * never overwrites existing bookings or settings: overlapping bookings are
 * skipped and reported to the user.
 */

import { isCountrySupported } from '../countries/registry.js';
import { validateBooking } from './storage-service.js';

export const PLAN_SHARE_TYPE = 'vakantieplanner-plan';
export const PLAN_SHARE_VERSION = 1;

/** @param {Object} state @returns {Object} shareable plan object */
export function buildSharePlan(state) {
  return {
    type: PLAN_SHARE_TYPE,
    version: PLAN_SHARE_VERSION,
    country: state.settings.country,
    region: state.settings.region || '',
    workingDays: [...state.settings.workingDays],
    workHours: { ...(state.settings.workHours || {}) },
    annualLeaveAllowance: state.settings.annualLeaveAllowance,
    bookings: state.bookings.map((booking) => ({
      startDate: booking.startDate,
      endDate: booking.endDate,
      type: booking.type,
      note: booking.note || '',
      ...(booking.hours !== undefined && booking.hours !== null ? { hours: booking.hours } : {}),
    })),
  };
}

/** @param {Object} state @returns {string} pretty JSON share plan */
export function exportSharePlan(state) {
  return JSON.stringify(buildSharePlan(state), null, 2);
}

/**
 * Parse and validate a shared plan.
 * @param {string} text file contents
 * @returns {Object} validated plan
 * @throws {Error} with an 'importInvalid' message when invalid
 */
export function parseSharePlan(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('importInvalid: file is not valid JSON');
  }
  const errors = [];
  if (!parsed || typeof parsed !== 'object' || parsed.type !== PLAN_SHARE_TYPE) {
    errors.push('invalid plan type');
  }
  if (!parsed || parsed.version !== PLAN_SHARE_VERSION) {
    errors.push(`unsupported version: ${parsed && parsed.version}`);
  }
  if (!parsed || !isCountrySupported(parsed.country)) {
    errors.push(`unsupported country: ${parsed && parsed.country}`);
  }
  if (!parsed || !Array.isArray(parsed.bookings)) {
    errors.push('bookings must be an array');
  } else {
    for (const booking of parsed.bookings) {
      for (const error of validateBooking(booking)) errors.push(`booking: ${error}`);
    }
  }
  if (parsed && parsed.workingDays !== undefined) {
    const valid =
      Array.isArray(parsed.workingDays) &&
      parsed.workingDays.every((day) => Number.isInteger(day) && day >= 1 && day <= 7);
    if (!valid) errors.push('invalid workingDays');
  }
  if (errors.length > 0) {
    throw new Error(`importInvalid: ${errors.join('; ')}`);
  }
  return parsed;
}

function rangesOverlap(a, b) {
  return a.startDate <= b.endDate && a.endDate >= b.startDate;
}

/**
 * Merge shared bookings into the current state. Existing bookings and
 * settings are never modified; bookings that overlap an existing or already
 * imported booking are skipped.
 * @param {Object} state current application state
 * @param {Object} plan validated plan from parseSharePlan
 * @returns {{state: Object, added: Object[], skipped: number}}
 */
export function mergeSharePlan(state, plan) {
  const additions = [];
  let skipped = 0;
  for (const booking of plan.bookings) {
    const overlaps =
      state.bookings.some((existing) => rangesOverlap(existing, booking)) ||
      additions.some((existing) => rangesOverlap(existing, booking));
    if (overlaps) {
      skipped += 1;
      continue;
    }
    additions.push(booking);
  }
  const booked = additions.map((booking, index) => ({
    ...booking,
    id: `booking-share-${Date.now()}-${index}`,
  }));
  return {
    state: { ...state, bookings: [...state.bookings, ...booked] },
    added: booked,
    skipped,
  };
}
