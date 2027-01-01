/**
 * Finland public holidays.
 *
 * 13 official public holidays. Midsummer Day is the Saturday between 20 and
 * 26 June; All Saints' Day is the Saturday between 31 October and 6 November.
 * Midsummer Eve and Christmas Eve are de facto days off for many people but
 * are NOT official holidays and are not listed. Maundy Thursday is also not
 * an official holiday. Movable Christian holidays follow the Western Easter.
 *
 * Notes and limitations:
 * - Åland's Autonomy Day (9 June) is a paid holiday only for public sector
 *   employees and is not listed.
 * - No substitute day at weekends; no regional public holidays in this module.
 * - An official holiday is not automatically a paid day off; defaults can be
 *   overridden per holiday in the settings.
 *
 * Reference: https://en.wikipedia.org/wiki/Public_holidays_in_Finland
 * Verify against finlex.fi (Laki yleisistä vapaapäivistä).
 */

import { getEasterSunday, getEasterMonday, getAscensionDay } from '../../engine/easter-calculator.js';
import { addDays, getISOWeekday } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { FINLAND_HOLIDAYS_URL } from './config.js';

const SOURCE = FINLAND_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'FI',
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

/** The Saturday on or after `iso` (ISO weekday 6 = Saturday). */
function saturdayOnOrAfter(iso) {
  return addDays(iso, (6 - getISOWeekday(iso) + 7) % 7);
}

/**
 * @param {number} year
 * @returns {import('../shared/holiday-schema.js').Holiday[]} sorted by date
 */
export function getFinnishHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  const holidays = [
    holiday('fi-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('fi-driekoningen', 'holidays.at-drei-koenige', `${year}-01-06`),
    holiday('fi-goede-vrijdag', 'holidays.goede-vrijdag', addDays(easter, -2)),
    holiday('fi-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('fi-tweede-paasdag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('fi-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('fi-hemelvaartsdag', 'holidays.hemelvaartsdag', getAscensionDay(year)),
    holiday('fi-eerste-pinksterdag', 'holidays.eerste-pinksterdag', addDays(easter, 49)),
    // Midsummer Day: the Saturday between 20 and 26 June.
    holiday('fi-midsommar', 'holidays.fi-midsommar', saturdayOnOrAfter(`${year}-06-20`)),
    // All Saints' Day: the Saturday between 31 October and 6 November.
    holiday('fi-allerheiligen', 'holidays.be-allerheiligen', saturdayOnOrAfter(`${year}-10-31`)),
    holiday('fi-onafhankelijkheid', 'holidays.fi-onafhankelijkheid', `${year}-12-06`),
    holiday('fi-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('fi-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
