/**
 * Easter calculation using the Anonymous Gregorian algorithm
 * (Meeus/Jones/Butcher), valid for the Gregorian calendar (year >= 1583).
 *
 * All movable Dutch holidays are derived from Easter Sunday:
 * - Goede Vrijdag:        Easter Sunday - 2 days
 * - Eerste Paasdag:       Easter Sunday
 * - Tweede Paasdag:       Easter Sunday + 1 day
 * - Hemelvaartsdag:       Easter Sunday + 39 days
 * - Eerste Pinksterdag:   Easter Sunday + 49 days
 * - Tweede Pinksterdag:   Easter Sunday + 50 days
 */

import { addDays } from './date-utils.js';

/**
 * @param {number} year Gregorian calendar year (>= 1583)
 * @returns {string} ISO date of Easter Sunday
 */
export function getEasterSunday(year) {
  if (!Number.isInteger(year) || year < 1583) {
    throw new Error(`Easter calculation requires a Gregorian year >= 1583, got ${year}`);
  }
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** @param {number} year @returns {string} ISO date of Good Friday */
export function getGoodFriday(year) {
  return addDays(getEasterSunday(year), -2);
}

/** @param {number} year @returns {string} ISO date of Easter Monday */
export function getEasterMonday(year) {
  return addDays(getEasterSunday(year), 1);
}

/** @param {number} year @returns {string} ISO date of Ascension Day */
export function getAscensionDay(year) {
  return addDays(getEasterSunday(year), 39);
}

/** @param {number} year @returns {string} ISO date of Whit Sunday */
export function getWhitSunday(year) {
  return addDays(getEasterSunday(year), 49);
}

/** @param {number} year @returns {string} ISO date of Whit Monday */
export function getWhitMonday(year) {
  return addDays(getEasterSunday(year), 50);
}

/**
 * Carnival Tuesday (Vastelaovend / carnavalsdinsdag), the day before
 * Ash Wednesday: Easter Sunday - 47 days. Regional celebration only,
 * not an official public holiday in the Netherlands.
 * @param {number} year
 * @returns {string}
 */
export function getCarnivalTuesday(year) {
  return addDays(getEasterSunday(year), -47);
}
