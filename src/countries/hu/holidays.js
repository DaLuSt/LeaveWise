/**
 * Hungary public holidays.
 *
 * 13 annual public holidays. Movable holidays follow the Western Easter:
 * Good Friday (-2), Easter Sunday, Easter Monday (+1), Whit Sunday (+49) and
 * Whit Monday (+50).
 *
 * Notes and limitations:
 * - Extra or bridge days declared per year by government decree (for example
 *   21 August 2026) are NOT hardcoded; add them as custom holidays.
 * - The December 24 change is NOT included; add it as a custom holiday for
 *   the years it applies.
 * - No substitute day at weekends; no regional public holidays.
 * - An official holiday is not automatically a paid day off; defaults can be
 *   overridden per holiday in the settings.
 *
 * Reference: https://en.wikipedia.org/wiki/Public_holidays_in_Hungary
 * Verify against the official Hungarian Gazette when implementing changes.
 */

import { getEasterSunday, getEasterMonday } from '../../engine/easter-calculator.js';
import { addDays } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { HUNGARY_HOLIDAYS_URL } from './config.js';

const SOURCE = HUNGARY_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'HU',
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

/**
 * @param {number} year
 * @returns {import('../shared/holiday-schema.js').Holiday[]} sorted by date
 */
export function getHungarianHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  const holidays = [
    holiday('hu-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('hu-15-maart', 'holidays.hu-15-maart', `${year}-03-15`),
    holiday('hu-goede-vrijdag', 'holidays.goede-vrijdag', addDays(easter, -2)),
    holiday('hu-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('hu-tweede-paasdag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('hu-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('hu-eerste-pinksterdag', 'holidays.eerste-pinksterdag', addDays(easter, 49)),
    holiday('hu-tweede-pinksterdag', 'holidays.tweede-pinksterdag', addDays(easter, 50)),
    holiday('hu-20-augustus', 'holidays.hu-20-augustus', `${year}-08-20`),
    holiday('hu-23-oktober', 'holidays.hu-23-oktober', `${year}-10-23`),
    holiday('hu-allerheiligen', 'holidays.be-allerheiligen', `${year}-11-01`),
    holiday('hu-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('hu-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
