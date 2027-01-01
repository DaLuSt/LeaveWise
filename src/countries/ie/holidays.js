/**
 * Ireland public holidays.
 *
 * 10 public holidays. St Brigid's Day is the first Monday in February, or
 * 1 February itself when that day is a Friday (first observed in 2023).
 * May Day, the June and August bank holidays fall on the first Monday of
 * their month; the October bank holiday falls on the last Monday of October.
 * Easter Monday follows the Western Easter. Good Friday is NOT a public
 * holiday in Ireland.
 *
 * Notes and limitations:
 * - When a public holiday falls on a weekend, employees get a paid day off
 *   within a month, extra annual leave or extra pay instead; this is NOT
 *   modelled as a substitute day.
 * - No regional public holidays in this module.
 * - An official holiday is not automatically a paid day off; defaults can be
 *   overridden per holiday in the settings.
 *
 * Official guide: Citizens Information —
 * https://www.citizensinformation.ie/en/employment/employment-rights-and-conditions/leave-and-holidays/public-holidays/
 * Verify against gov.ie when implementing changes.
 */

import { getEasterMonday } from '../../engine/easter-calculator.js';
import { addDays, getISOWeekday, daysInMonth } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { IRELAND_HOLIDAYS_URL } from './config.js';

const SOURCE = IRELAND_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'IE',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: HolidayCategory.NATIONAL,
    official: true,
    regions: ['*'],
    defaultNonWorking: true,
    isNonWorking: true,
    source: SOURCE,
  };
}

function pad(value) {
  return String(value).padStart(2, '0');
}

/** First Monday of a calendar month. */
function firstMondayOfMonth(year, month) {
  const first = `${year}-${pad(month)}-01`;
  return addDays(first, (1 - getISOWeekday(first) + 7) % 7);
}

/** Last Monday of a calendar month. */
function lastMondayOfMonth(year, month) {
  const last = `${year}-${pad(month)}-${pad(daysInMonth(year, month))}`;
  return addDays(last, -((getISOWeekday(last) - 1 + 7) % 7));
}

/** St Brigid's Day: first Monday in February, or 1 February on a Friday. */
function stBrigidsDay(year) {
  const first = `${year}-02-01`;
  return getISOWeekday(first) === 5 ? first : firstMondayOfMonth(year, 2);
}

/**
 * @param {number} year
 * @returns {import('../shared/holiday-schema.js').Holiday[]} sorted by date
 */
export function getIrishHolidaysForYear(year) {
  const holidays = [
    holiday('ie-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('ie-sint-brigid', 'holidays.ie-sint-brigid', stBrigidsDay(year)),
    holiday('ie-sint-patrick', 'holidays.ie-sint-patrick', `${year}-03-17`),
    holiday('ie-paasmaandag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('ie-mei', 'holidays.be-arbeid', firstMondayOfMonth(year, 5)),
    holiday('ie-juni-bankholiday', 'holidays.ie-juni-bankholiday', firstMondayOfMonth(year, 6)),
    holiday('ie-augustus-bankholiday', 'holidays.ie-augustus-bankholiday', firstMondayOfMonth(year, 8)),
    holiday('ie-oktober-bankholiday', 'holidays.ie-oktober-bankholiday', lastMondayOfMonth(year, 10)),
    holiday('ie-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('ie-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
