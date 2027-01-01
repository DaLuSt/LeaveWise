import { getEasterSunday } from '../../engine/easter-calculator.js';
import { addDays, getISOWeekday } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { LITHUANIA_HOLIDAYS_URL } from './config.js';

const SOURCE = LITHUANIA_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'LT',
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

function firstSundayOfMonth(year, month) {
  const first = `${year}-${String(month).padStart(2, '0')}-01`;
  return addDays(first, (7 - getISOWeekday(first)) % 7);
}

export function getLithuanianHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  const holidays = [
    holiday('lt-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('lt-staatelijkheid', 'holidays.lt-staatelijkheid', `${year}-02-16`),
    holiday('lt-onafhankelijkheid', 'holidays.lt-onafhankelijkheid', `${year}-03-11`),
    holiday('lt-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('lt-tweede-paasdag', 'holidays.be-paasmaandag', addDays(easter, 1)),
    holiday('lt-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('lt-moedersdag', 'holidays.lt-moedersdag', firstSundayOfMonth(year, 5)),
    holiday('lt-vadersdag', 'holidays.lt-vadersdag', firstSundayOfMonth(year, 6)),
    holiday('lt-jonines', 'holidays.lt-jonines', `${year}-06-24`),
    holiday('lt-mindaugas', 'holidays.lt-mindaugas', `${year}-07-06`),
    holiday('lt-olv-hemelvaart', 'holidays.be-olv-hemelvaart', `${year}-08-15`),
    holiday('lt-allerheiligen', 'holidays.be-allerheiligen', `${year}-11-01`),
    holiday('lt-kerstavond', 'holidays.lt-kerstavond', `${year}-12-24`),
    holiday('lt-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('lt-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];

  if (year >= 2020) {
    holidays.push(holiday('lt-allerzielen', 'holidays.lt-allerzielen', `${year}-11-02`));
  }

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
