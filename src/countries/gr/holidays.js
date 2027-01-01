/**
 * Greece public holidays.
 *
 * 13 official public holidays. Movable holidays follow the ORTHODOX Easter
 * (Julian calendar), like Cyprus and Bulgaria — see easter-calculator.js:
 * - Clean Monday (-48)
 * - Good Friday (-2), Easter Sunday, Easter Monday (+1)
 * - Whit Monday (+50)
 *
 * Notes and limitations:
 * - Greek law transfers nothing when a holiday falls on a weekend.
 * - No regional public holidays in this module; local community days are not
 *   listed.
 * - An official holiday is not automatically a paid day off; defaults can be
 *   overridden per holiday in the settings.
 *
 * Reference: https://en.wikipedia.org/wiki/Public_holidays_in_Greece
 * Verify against official Greek sources when implementing changes.
 */

import {
  getOrthodoxEasterSunday,
  getOrthodoxGoodFriday,
  getOrthodoxEasterMonday,
} from '../../engine/easter-calculator.js';
import { addDays } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { GREECE_HOLIDAYS_URL } from './config.js';

const SOURCE = GREECE_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'GR',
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
export function getGreekHolidaysForYear(year) {
  const easter = getOrthodoxEasterSunday(year);
  const holidays = [
    holiday('gr-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('gr-driekoningen', 'holidays.at-drei-koenige', `${year}-01-06`),
    holiday('gr-schoon-maandag', 'holidays.cy-schoon-maandag', addDays(easter, -48)),
    holiday('gr-onafhankelijkheid', 'holidays.gr-onafhankelijkheid', `${year}-03-25`),
    holiday('gr-goede-vrijdag', 'holidays.goede-vrijdag', getOrthodoxGoodFriday(year)),
    holiday('gr-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('gr-tweede-paasdag', 'holidays.be-paasmaandag', getOrthodoxEasterMonday(year)),
    holiday('gr-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('gr-tweede-pinksterdag', 'holidays.tweede-pinksterdag', addDays(easter, 50)),
    holiday('gr-olv-hemelvaart', 'holidays.be-olv-hemelvaart', `${year}-08-15`),
    holiday('gr-ochi-dag', 'holidays.cy-ochi-dag', `${year}-10-28`),
    holiday('gr-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('gr-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
