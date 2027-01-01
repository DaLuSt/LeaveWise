import { getEasterSunday, getEasterMonday, getAscensionDay } from '../../engine/easter-calculator.js';
import { addDays, getISOWeekday } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { ICELAND_HOLIDAYS_URL } from './config.js';

const SOURCE = ICELAND_HOLIDAYS_URL;

function holiday(id, nameKey, date, defaultNonWorking = true) {
  return {
    id,
    countryCode: 'IS',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: HolidayCategory.NATIONAL,
    official: true,
    regions: ['*'],
    defaultNonWorking,
    isNonWorking: defaultNonWorking,
    source: SOURCE,
  };
}

function firstDayOfSummer(year) {
  const april19 = `${year}-04-19`;
  return addDays(april19, (4 - getISOWeekday(april19) + 7) % 7);
}

function firstMondayOfAugust(year) {
  const august1 = `${year}-08-01`;
  return addDays(august1, (1 - getISOWeekday(august1) + 7) % 7);
}

export function getIcelandicHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  const holidays = [
    holiday('is-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('is-skirtorsdag', 'holidays.is-skirtorsdag', addDays(easter, -3)),
    holiday('is-goede-vrijdag', 'holidays.goede-vrijdag', addDays(easter, -2)),
    holiday('is-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('is-tweede-paasdag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('is-eerste-zomerdag', 'holidays.is-eerste-zomerdag', firstDayOfSummer(year)),
    holiday('is-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('is-hemelvaartsdag', 'holidays.hemelvaartsdag', getAscensionDay(year)),
    holiday('is-eerste-pinksterdag', 'holidays.eerste-pinksterdag', addDays(easter, 49)),
    holiday('is-tweede-pinksterdag', 'holidays.tweede-pinksterdag', addDays(easter, 50)),
    holiday('is-nationale-dag', 'holidays.is-nationale-dag', `${year}-06-17`),
    holiday('is-verslunarmanna', 'holidays.is-verslunarmanna', firstMondayOfAugust(year)),
    holiday('is-kerstavond', 'holidays.is-kerstavond', `${year}-12-24`, false),
    holiday('is-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('is-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
    holiday('is-oudjaarsdag', 'holidays.is-oudjaarsdag', `${year}-12-31`, false),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
