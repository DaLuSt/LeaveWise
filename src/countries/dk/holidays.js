/**
 * Denmark public holidays (helligdage).
 *
 * 10 statutory public holidays. Store Bededag (Great Prayer Day) was abolished
 * with effect from 1 January 2024 and is therefore NOT listed; 1 May and
 * Constitution Day (5 June) are flag days, not helligdage. Movable holidays
 * follow the Western Easter.
 *
 * Notes and limitations:
 * - No automatic substitute day at weekends; no regional public holidays.
 * - An official holiday is not automatically a paid day off; defaults can be
 *   overridden per holiday in the settings.
 *
 * Reference: https://danmarkshelligdage.dk/en/ (helligdage per § 2 of the
 * Shop Closing Act, as amended in 2023). Verify against retsinformation.dk.
 */

import { getEasterSunday, getEasterMonday, getAscensionDay } from '../../engine/easter-calculator.js';
import { addDays } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { DENMARK_HOLIDAYS_URL } from './config.js';

const SOURCE = DENMARK_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'DK',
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
export function getDanishHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  const holidays = [
    holiday('dk-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('dk-skaertorsdag', 'holidays.dk-skaertorsdag', addDays(easter, -3)),
    holiday('dk-langfredag', 'holidays.goede-vrijdag', addDays(easter, -2)),
    holiday('dk-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('dk-tweede-paasdag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('dk-hemelvaartsdag', 'holidays.hemelvaartsdag', getAscensionDay(year)),
    holiday('dk-eerste-pinksterdag', 'holidays.eerste-pinksterdag', addDays(easter, 49)),
    holiday('dk-tweede-pinksterdag', 'holidays.tweede-pinksterdag', addDays(easter, 50)),
    holiday('dk-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('dk-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
