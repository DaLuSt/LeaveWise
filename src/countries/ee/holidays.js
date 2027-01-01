/**
 * Estonia public holidays (riigipühad).
 *
 * 12 statutory non-working days: the national day (24 February) plus 11
 * public holidays. Good Friday, Easter Sunday and Pentecost Sunday are
 * movable (Western Easter); there is NO Easter Monday or Whit Monday and
 * New Year's Day IS a public holiday.
 *
 * Notes and limitations:
 * - The working day before New Year's Day, Independence Day, Victory Day and
 *   Christmas Eve is shortened by three hours (Employment Contracts Act § 53);
 *   this is NOT modelled.
 * - No substitute day at weekends; no regional public holidays.
 * - An official holiday is not automatically a paid day off; defaults can be
 *   overridden per holiday in the settings.
 *
 * Official source: Estonian State Chancellery —
 * https://riigikantselei.ee/riiklikud-sumbolid-preemiad-ja-tahtpaevad/puhad-ja-tahtpaevad/riigipuhad
 * Verify against the Pühade ja tähtpäevade seadus (Riigi Teataja).
 */

import { getEasterSunday } from '../../engine/easter-calculator.js';
import { addDays } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { ESTONIA_HOLIDAYS_URL } from './config.js';

const SOURCE = ESTONIA_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'EE',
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
export function getEstonianHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  const holidays = [
    holiday('ee-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('ee-iseseisvuspaev', 'holidays.ee-iseseisvuspaev', `${year}-02-24`),
    holiday('ee-goede-vrijdag', 'holidays.goede-vrijdag', addDays(easter, -2)),
    holiday('ee-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('ee-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('ee-eerste-pinksterdag', 'holidays.eerste-pinksterdag', addDays(easter, 49)),
    holiday('ee-overwinning', 'holidays.ee-overwinning', `${year}-06-23`),
    holiday('ee-midsommar', 'holidays.ee-midsommar', `${year}-06-24`),
    holiday('ee-onafhankelijkheid', 'holidays.ee-onafhankelijkheid', `${year}-08-20`),
    holiday('ee-kerstavond', 'holidays.ee-kerstavond', `${year}-12-24`),
    holiday('ee-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('ee-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
