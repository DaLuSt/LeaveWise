import { getEasterMonday, getAscensionDay, getWhitMonday } from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { LUXEMBOURG_HOLIDAYS_URL } from './config.js';

const SOURCE = LUXEMBOURG_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'LU',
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

export function getLuxembourgishHolidaysForYear(year) {
  const holidays = [
    holiday('lu-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('lu-paasmaandag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('lu-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('lu-hemelvaartsdag', 'holidays.hemelvaartsdag', getAscensionDay(year)),
    holiday('lu-pinkstermaandag', 'holidays.tweede-pinksterdag', getWhitMonday(year)),
    holiday('lu-nationale-dag', 'holidays.lu-nationale-dag', `${year}-06-23`),
    holiday('lu-olv-hemelvaart', 'holidays.be-olv-hemelvaart', `${year}-08-15`),
    holiday('lu-allerheiligen', 'holidays.be-allerheiligen', `${year}-11-01`),
    holiday('lu-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('lu-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  if (year >= 2019) {
    holidays.push(holiday('lu-europadag', 'holidays.lu-europadag', `${year}-05-09`));
  }

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
