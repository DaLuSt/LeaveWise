import { addDays } from '../../engine/date-utils.js';
import {
  getOrthodoxEasterSunday,
  getOrthodoxGoodFriday,
  getOrthodoxEasterMonday,
} from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import {
  ROMANIA_HOLIDAYS_URL,
  ROMANIA_JANUARY_HOLIDAYS_URL,
} from './config.js';

const SOURCE = ROMANIA_HOLIDAYS_URL;

function holiday(id, nameKey, date, source = SOURCE) {
  return {
    id,
    countryCode: 'RO',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: HolidayCategory.NATIONAL,
    official: true,
    regions: ['*'],
    defaultNonWorking: true,
    isNonWorking: true,
    source,
  };
}

export function getRomanianHolidaysForYear(year) {
  const easter = getOrthodoxEasterSunday(year);
  const holidays = [
    holiday('ro-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('ro-tweede-januari', 'holidays.ro-tweede-januari', `${year}-01-02`),
  ];
  if (year >= 2023) {
    holidays.push(
      holiday('ro-boboteaza', 'holidays.ro-boboteaza', `${year}-01-06`, ROMANIA_JANUARY_HOLIDAYS_URL),
      holiday('ro-sint-johannes-de-doper', 'holidays.ro-sint-johannes-de-doper', `${year}-01-07`, ROMANIA_JANUARY_HOLIDAYS_URL),
    );
  }
  holidays.push(
    holiday('ro-unie', 'holidays.ro-unie', `${year}-01-24`),
    holiday('ro-goede-vrijdag', 'holidays.goede-vrijdag', getOrthodoxGoodFriday(year)),
    holiday('ro-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('ro-tweede-paasdag', 'holidays.be-paasmaandag', getOrthodoxEasterMonday(year)),
    holiday('ro-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('ro-kinderdag', 'holidays.ro-kinderdag', `${year}-06-01`),
    holiday('ro-eerste-pinksterdag', 'holidays.eerste-pinksterdag', addDays(easter, 49)),
    holiday('ro-tweede-pinksterdag', 'holidays.tweede-pinksterdag', addDays(easter, 50)),
    holiday('ro-olv-hemelvaart', 'holidays.be-olv-hemelvaart', `${year}-08-15`),
    holiday('ro-sint-andreas', 'holidays.ro-sint-andreas', `${year}-11-30`),
    holiday('ro-nationale-dag', 'holidays.ro-nationale-dag', `${year}-12-01`),
    holiday('ro-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('ro-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  );
  return holidays.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}
