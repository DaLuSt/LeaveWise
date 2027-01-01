/**
 * Croatia public holidays (blagdani i neradni dani).
 *
 * 14 nationwide days according to the Zakon o blagdanima, spomendanima i
 * neradnim danima (NN 110/2019, amended by NN 72/2025, in force since
 * 1 May 2025). Note: Statehood Day is 30 May since 2020 (25 June applied
 * until 2001), and 18 November became a non-working day in 2020.
 * Movable holidays follow the Western Easter.
 *
 * Notes and limitations:
 * - Memorial days (spomendani) such as 8 October and 9 May are NOT
 *   non-working days and are not listed.
 * - Religious days of other faiths can entitle believers to a day off;
 *   these are not listed.
 * - No regional public holidays; no automatic substitute day at weekends.
 * - An official holiday is not automatically a paid day off; defaults can
 *   be overridden per holiday in the settings.
 *
 * Definitive source: Narodne novine (official gazette) —
 * https://narodne-novine.nn.hr/clanci/sluzbeni/2019_11_110_2212.html
 * Verify against the official source when implementing changes.
 */

import { getEasterSunday, getEasterMonday } from '../../engine/easter-calculator.js';
import { addDays } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { CROATIA_HOLIDAYS_URL } from './config.js';

const SOURCE = CROATIA_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'HR',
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
export function getCroatianHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  const holidays = [
    holiday('hr-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('hr-driekoningen', 'holidays.at-drei-koenige', `${year}-01-06`),
    holiday('hr-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('hr-tweede-paasdag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('hr-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('hr-tijelovo', 'holidays.de-fronleichnam', addDays(easter, 60)),
    holiday('hr-staatlikheid', 'holidays.hr-staatlikheid', `${year}-05-30`),
    holiday('hr-antifascisme', 'holidays.hr-antifascisme', `${year}-06-22`),
    holiday('hr-overwinning', 'holidays.hr-overwinning', `${year}-08-05`),
    holiday('hr-olv-hemelvaart', 'holidays.be-olv-hemelvaart', `${year}-08-15`),
    holiday('hr-allerheiligen', 'holidays.be-allerheiligen', `${year}-11-01`),
    holiday('hr-herdenking', 'holidays.hr-herdenking', `${year}-11-18`),
    holiday('hr-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('hr-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
