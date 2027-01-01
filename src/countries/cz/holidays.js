/**
 * Czechia public holidays (státní svátky a ostatní svátky).
 *
 * 13 nationwide non-working days under law 245/2000 Sb. Movable holidays
 * follow the Western Easter. Významné dny (significant days) are commemoration
 * days only and are NOT non-working days, so they are not listed.
 *
 * Notes and limitations:
 * - Not every of these days automatically grants every employee a day off;
 *   the CAO, employment contract or employer policy decides (defaults can
 *   be overridden per holiday in the settings).
 * - No regional public holidays; no automatic substitute day at weekends.
 * - One-off holidays are NOT included; add them as custom holidays.
 *
 * Reference: law 245/2000 Sb. overview —
 * https://cs.wikipedia.org/wiki/St%C3%A1tn%C3%AD_sv%C3%A1tky_%C4%8Ceska
 * Verify against the official law when implementing changes.
 */

import { getGoodFriday, getEasterMonday } from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { CZECHIA_HOLIDAYS_URL } from './config.js';

const SOURCE = CZECHIA_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'CZ',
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
export function getCzechHolidaysForYear(year) {
  const holidays = [
    holiday('cz-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('cz-goede-vrijdag', 'holidays.goede-vrijdag', getGoodFriday(year)),
    holiday('cz-tweede-paasdag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('cz-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('cz-overwinning', 'holidays.cz-overwinning', `${year}-05-08`),
    holiday('cz-cyrillus', 'holidays.cz-cyrillus', `${year}-07-05`),
    holiday('cz-jan-hus', 'holidays.cz-jan-hus', `${year}-07-06`),
    holiday('cz-staatlikheid', 'holidays.cz-staatlikheid', `${year}-09-28`),
    holiday('cz-onafhankelijkheid', 'holidays.cz-onafhankelijkheid', `${year}-10-28`),
    holiday('cz-vrijheid-democratie', 'holidays.cz-vrijheid-democratie', `${year}-11-17`),
    holiday('cz-kerstavond', 'holidays.cz-kerstavond', `${year}-12-24`),
    holiday('cz-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('cz-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
