import { getEasterSunday } from '../../engine/easter-calculator.js';
import { addDays } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { POLAND_HOLIDAYS_URL } from './config.js';

const SOURCE = POLAND_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'PL',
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

export function getPolishHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  const holidays = [
    holiday('pl-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('pl-driekoningen', 'holidays.at-drei-koenige', `${year}-01-06`),
    holiday('pl-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('pl-tweede-paasdag', 'holidays.be-paasmaandag', addDays(easter, 1)),
    holiday('pl-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('pl-3-mei', 'holidays.pl-3-mei', `${year}-05-03`),
    holiday('pl-pinksteren', 'holidays.eerste-pinksterdag', addDays(easter, 49)),
    holiday('pl-boze-cialo', 'holidays.pl-boze-cialo', addDays(easter, 60)),
    holiday('pl-olv-hemelvaart', 'holidays.be-olv-hemelvaart', `${year}-08-15`),
    holiday('pl-allerheiligen', 'holidays.be-allerheiligen', `${year}-11-01`),
    holiday('pl-onafhankelijkheid', 'holidays.pl-onafhankelijkheid', `${year}-11-11`),
    holiday('pl-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('pl-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  if (year >= 2025) {
    holidays.push(holiday('pl-kerstavond', 'holidays.pl-kerstavond', `${year}-12-24`));
  }

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
