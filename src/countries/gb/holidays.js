/**
 * United Kingdom bank holidays.
 *
 * The UK has no single nationwide holiday list: bank holidays are regulated
 * per nation. This module provides:
 * - 6 holidays that apply in ALL nations (nationwide);
 * - nation-specific holidays, added when `settings.region` selects a nation
 *   (ENG = England, WAL = Wales, SCT = Scotland, NIR = Northern Ireland);
 * - substitute weekdays: when a bank holiday falls on a Saturday or Sunday,
 *   a substitute weekday becomes a bank holiday, normally the following
 *   Monday. If that day is already taken by another holiday or substitute,
 *   the next free weekday is used (e.g. Christmas Day on Saturday and
 *   Boxing Day on Sunday produce substitutes on Monday 27 and Tuesday 28
 *   December).
 *
 * Nation rules:
 * - England & Wales (and Northern Ireland): Easter Monday, Early May bank
 *   holiday (first Monday of May), Spring bank holiday (last Monday of May)
 *   and Summer bank holiday (last Monday of August).
 * - Scotland: 2 January, St Andrew's Day (30 November), Early May and Spring
 *   bank holidays and Summer bank holiday on the FIRST Monday of August.
 *   Scotland does NOT celebrate Easter Monday.
 * - Northern Ireland: same as England & Wales, plus St Patrick's Day
 *   (17 March) and the Battle of the Boyne / Orangemen's Day (12 July).
 *
 * Notes and limitations:
 * - One-off bank holidays (e.g. jubilee or mourning days) are NOT included;
 *   they are exceptional and can be added as custom holidays in the app.
 * - Whether a bank holiday is a paid day off depends on the employment
 *   contract; defaults can be overridden per holiday in the settings.
 *
 * Definitive source: https://www.gov.uk/bank-holidays — verify against the
 * official dataset when implementing changes.
 */

import { getGoodFriday, getEasterMonday } from '../../engine/easter-calculator.js';
import { addDays, getISOWeekday, isWeekend, daysInMonth } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { gbRegions } from './regions.js';
import { GB_BANK_HOLIDAYS_URL } from './config.js';

const SOURCE = GB_BANK_HOLIDAYS_URL;
const MONDAY = 1;
const SATURDAY = 6;

function holiday(id, nameKey, date, regions = ['*']) {
  const nationwide = regions.length === 1 && regions[0] === '*';
  return {
    id,
    countryCode: 'GB',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: nationwide ? HolidayCategory.NATIONAL : HolidayCategory.REGIONAL,
    official: true,
    regions,
    defaultNonWorking: true,
    isNonWorking: true,
    source: SOURCE,
    isSubstitute: false,
  };
}

function pad(value) {
  return String(value).padStart(2, '0');
}

/**
 * First occurrence of `isoWeekday` in a month (ISO weekday: 1 = Monday).
 * @param {number} year
 * @param {number} month calendar month 1-12
 * @param {number} isoWeekday
 * @returns {string} ISO date
 */
export function firstWeekdayOfMonth(year, month, isoWeekday) {
  const first = `${year}-${pad(month)}-01`;
  const offset = (isoWeekday - getISOWeekday(first) + 7) % 7;
  return addDays(first, offset);
}

/**
 * Last occurrence of `isoWeekday` in a month (ISO weekday: 1 = Monday).
 * @param {number} year
 * @param {number} month calendar month 1-12
 * @param {number} isoWeekday
 * @returns {string} ISO date
 */
export function lastWeekdayOfMonth(year, month, isoWeekday) {
  const last = `${year}-${pad(month)}-${pad(daysInMonth(year, month))}`;
  const offset = (getISOWeekday(last) - isoWeekday + 7) % 7;
  return addDays(last, -offset);
}

function nextMonday(iso) {
  const weekday = getISOWeekday(iso);
  return addDays(iso, weekday === SATURDAY ? 2 : 1);
}

/**
 * Add substitute weekdays for bank holidays that fall on a weekend.
 * The original weekend holiday is kept; the substitute is added with
 * `isSubstitute: true` and the id suffix `-substitut`. Substitutes are
 * assigned in chronological order; a candidate that is already taken (by an
 * actual holiday or an earlier substitute) moves to the next free weekday.
 * @param {import('../shared/holiday-schema.js').Holiday[]} holidays
 * @returns {import('../shared/holiday-schema.js').Holiday[]} sorted by date
 */
export function applySubstituteDays(holidays) {
  const result = [...holidays];
  const takenDates = new Set(holidays.map((entry) => entry.date));
  const weekendHolidays = holidays
    .filter((entry) => isWeekend(entry.date))
    .sort((a, b) => a.date.localeCompare(b.date));

  for (const entry of weekendHolidays) {
    let candidate = nextMonday(entry.date);
    while (takenDates.has(candidate)) {
      candidate = addDays(candidate, 1);
      if (isWeekend(candidate)) {
        candidate = nextMonday(candidate);
      }
    }
    takenDates.add(candidate);
    result.push({
      ...entry,
      id: `${entry.id}-substitut`,
      date: candidate,
      year: Number(candidate.slice(0, 4)),
      isSubstitute: true,
    });
  }

  return result.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * @param {number} year
 * @param {Object} [settings] with optional `region` (ENG, WAL, SCT, NIR)
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getBritishHolidaysForYear(year, settings = {}) {
  // Nationwide: these bank holidays apply in every UK nation.
  const nationwide = [
    holiday('gb-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('gb-goede-vrijdag', 'holidays.goede-vrijdag', getGoodFriday(year)),
    holiday('gb-vroege-mei', 'holidays.gb-vroege-mei', firstWeekdayOfMonth(year, 5, MONDAY)),
    holiday('gb-lente', 'holidays.gb-lente', lastWeekdayOfMonth(year, 5, MONDAY)),
    holiday('gb-kerstmis', 'holidays.be-kerstmis', `${year}-12-25`),
    holiday('gb-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  const region = settings.region;
  const isValidRegion = gbRegions.some((entry) => entry.code === region);
  const regional = isValidRegion
    ? britishRegionalRaw(year)
        .filter((entry) => entry.regions.includes(region))
        .map((entry) => ({
          ...entry,
          id: entry.id === 'gb-zomer-sct' ? 'gb-zomer' : entry.id,
          regions: [region],
        }))
    : [];

  return applySubstituteDays([...nationwide, ...regional]);
}

/**
 * Raw nation-specific bank holidays for a year, across all UK nations.
 * @param {number} year
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
function britishRegionalRaw(year) {
  return [
    // England, Wales and Northern Ireland: Easter Monday and a Summer bank
    // holiday on the LAST Monday of August.
    holiday('gb-paasmaandag', 'holidays.be-paasmaandag', getEasterMonday(year), ['ENG', 'WAL', 'NIR']),
    holiday('gb-zomer', 'holidays.gb-zomer', lastWeekdayOfMonth(year, 8, MONDAY), ['ENG', 'WAL', 'NIR']),
    // Scotland: 2 January, St Andrew's Day and a Summer bank holiday on the
    // FIRST Monday of August; no Easter Monday.
    holiday('gb-2-januari', 'holidays.gb-2-januari', `${year}-01-02`, ['SCT']),
    holiday('gb-zomer-sct', 'holidays.gb-zomer', firstWeekdayOfMonth(year, 8, MONDAY), ['SCT']),
    holiday('gb-sint-andreas', 'holidays.gb-sint-andreas', `${year}-11-30`, ['SCT']),
    // Northern Ireland additionally: St Patrick's Day and the Battle of the
    // Boyne (Orangemen's Day).
    holiday('gb-sint-patrick', 'holidays.gb-sint-patrick', `${year}-03-17`, ['NIR']),
    holiday('gb-boyne', 'holidays.gb-boyne', `${year}-07-12`, ['NIR']),
  ];
}

/**
 * All nation-specific bank holidays for a year, including substitute
 * weekdays. The settings UI uses this list to let users enable individual
 * regional days without selecting a nation first. The Scotland summer bank
 * holiday uses the id `gb-zomer-sct` to stay distinct from the
 * England/Wales/Northern Ireland summer bank holiday.
 * @param {number} year
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getBritishRegionalHolidays(year) {
  return applySubstituteDays(britishRegionalRaw(year));
}
