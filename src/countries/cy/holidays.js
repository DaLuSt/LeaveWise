/**
 * Cyprus public holidays.
 *
 * 16 nationwide days. Movable holidays follow the ORTHODOX Easter (Julian
 * calendar), like Bulgaria — see easter-calculator.js:
 * - Clean Monday (-48 days)
 * - Good Friday (-2), Holy Saturday (-1), Easter Sunday, Easter Monday (+1)
 * - Pentecost (Whit) Monday (+50)
 *
 * Notes and limitations:
 * - Optional religious holidays of Catholic, Protestant, Maronite and
 *   Armenian communities are NOT listed.
 * - Banks additionally close on Easter Tuesday; this is a bank-specific
 *   rule and is not listed.
 * - No substitute day at weekends; no regional public holidays.
 * - An official holiday is not automatically a paid day off; defaults can
 *   be overridden per holiday in the settings.
 *
 * Reference: https://en.wikipedia.org/wiki/Public_holidays_in_Cyprus
 * Verify against official sources when implementing changes.
 */

import {
  getOrthodoxEasterSunday,
  getOrthodoxGoodFriday,
  getOrthodoxEasterMonday,
} from '../../engine/easter-calculator.js';
import { addDays } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { CYPRUS_HOLIDAYS_URL } from './config.js';

const SOURCE = CYPRUS_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'CY',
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
export function getCypriotHolidaysForYear(year) {
  const easter = getOrthodoxEasterSunday(year);
  const holidays = [
    holiday('cy-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('cy-driekoningen', 'holidays.at-drei-koenige', `${year}-01-06`),
    holiday('cy-schoon-maandag', 'holidays.cy-schoon-maandag', addDays(easter, -48)),
    holiday('cy-griekse-onafhankelijkheid', 'holidays.cy-griekse-onafhankelijkheid', `${year}-03-25`),
    holiday('cy-nationale-feestdag', 'holidays.cy-nationale-feestdag', `${year}-04-01`),
    holiday('cy-goede-vrijdag', 'holidays.goede-vrijdag', getOrthodoxGoodFriday(year)),
    holiday('cy-stille-zaterdag', 'holidays.cy-stille-zaterdag', addDays(easter, -1)),
    holiday('cy-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('cy-tweede-paasdag', 'holidays.be-paasmaandag', getOrthodoxEasterMonday(year)),
    holiday('cy-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('cy-pinkstermaandag', 'holidays.tweede-pinksterdag', addDays(easter, 50)),
    holiday('cy-olv-hemelvaart', 'holidays.be-olv-hemelvaart', `${year}-08-15`),
    holiday('cy-onafhankelijkheid', 'holidays.cy-onafhankelijkheid', `${year}-10-01`),
    holiday('cy-ochi-dag', 'holidays.cy-ochi-dag', `${year}-10-28`),
    holiday('cy-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('cy-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
