/**
 * Bulgaria public holidays.
 *
 * Bulgaria has 12 nationwide public holidays. The movable holidays follow the
 * ORTHODOX Easter (Julian calendar), which often differs from the Western
 * Easter used by NL/BE/DE/FR/GB/ES/AT — see easter-calculator.js.
 *
 * Notes and limitations:
 * - Bulgaria has no regional public holidays in this module.
 * - One-off holidays are NOT included; add them as custom holidays.
 * - An official holiday is not automatically a paid day off; defaults can be
 *   overridden per holiday in the settings.
 *
 * Definitive source: Council of Ministers of Bulgaria —
 * https://www.gov.bg/en/About-Bulgaria/BULGARIAN-PUBLIC-HOLIDAYS
 * Verify against the official source when implementing changes.
 */

import { getOrthodoxGoodFriday, getOrthodoxEasterMonday } from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { BULGARIA_HOLIDAYS_URL } from './config.js';

const SOURCE = BULGARIA_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'BG',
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
export function getBulgarianHolidaysForYear(year) {
  const holidays = [
    holiday('bg-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('bg-bevrijdingsdag', 'holidays.bg-bevrijdingsdag', `${year}-03-03`),
    holiday('bg-goede-vrijdag', 'holidays.goede-vrijdag', getOrthodoxGoodFriday(year)),
    holiday('bg-paasmaandag', 'holidays.be-paasmaandag', getOrthodoxEasterMonday(year)),
    holiday('bg-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('bg-sint-joris', 'holidays.bg-sint-joris', `${year}-05-06`),
    holiday('bg-cyrillus', 'holidays.bg-cyrillus', `${year}-05-24`),
    holiday('bg-vereniging', 'holidays.bg-vereniging', `${year}-09-06`),
    holiday('bg-onafhankelijkheid', 'holidays.bg-onafhankelijkheid', `${year}-09-22`),
    holiday('bg-kerstavond', 'holidays.bg-kerstavond', `${year}-12-24`),
    holiday('bg-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('bg-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
