/**
 * Import service: validated JSON backup import plus form input validation.
 */

import { parseImport } from './storage-service.js';
import { isValidISODate, compareDates } from '../engine/date-utils.js';

/**
 * Import a JSON backup. The returned state is fully validated and migrated;
 * application state is only changed by the caller after a successful import.
 * @param {string} text file contents
 * @returns {Object} validated state
 * @throws {Error} with an 'importInvalid' message when invalid
 */
export function importJSON(text) {
  return parseImport(text);
}

/**
 * Validate booking form input.
 * @param {Object} input {startDate, endDate, type}
 * @returns {string[]} list of translation keys describing errors (empty when valid)
 */
export function validateBookingInput(input) {
  const errors = [];
  const startValid = isValidISODate(input.startDate);
  const endValid = isValidISODate(input.endDate);
  if (!startValid || !endValid) {
    errors.push('errors.invalidDate');
  } else if (compareDates(input.startDate, input.endDate) > 0) {
    errors.push('validation.endBeforeStart');
  }
  if (input.hours !== undefined && input.hours !== null) {
    if (!Number.isFinite(input.hours) || input.hours <= 0) {
      errors.push('validation.hoursPositive');
    } else if (input.startDate !== input.endDate) {
      // Hour-based leave applies to a single day; multi-day ranges use the
      // full/half-day model instead.
      errors.push('validation.hoursSingleDay');
    }
  }
  return errors;
}
