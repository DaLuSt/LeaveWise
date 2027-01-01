import { getEasterSunday } from '../../engine/easter-calculator.js';
import { addDays } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { NORWAY_HOLIDAYS_URL } from './config.js';

const SOURCE = NORWAY_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'NO',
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

export function getNorwegianHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  const holidays = [
    holiday('no-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('no-skjaertorsdag', 'holidays.no-skjaertorsdag', addDays(easter, -3)),
    holiday('no-goede-vrijdag', 'holidays.goede-vrijdag', addDays(easter, -2)),
    holiday('no-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('no-tweede-paasdag', 'holidays.be-paasmaandag', addDays(easter, 1)),
    holiday('no-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('no-grondwet', 'holidays.no-grondwet', `${year}-05-17`),
    holiday('no-hemelvaartsdag', 'holidays.hemelvaartsdag', addDays(easter, 39)),
    holiday('no-eerste-pinksterdag', 'holidays.eerste-pinksterdag', addDays(easter, 49)),
    holiday('no-tweede-pinksterdag', 'holidays.tweede-pinksterdag', addDays(easter, 50)),
    holiday('no-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('no-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
