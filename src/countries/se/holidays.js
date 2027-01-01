import { addDays, getISOWeekday } from '../../engine/date-utils.js';
import {
  getAscensionDay,
  getEasterMonday,
  getEasterSunday,
  getGoodFriday,
} from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { SWEDEN_HOLIDAYS_URL } from './config.js';

const SOURCE = SWEDEN_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'SE',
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

function saturdayInWindow(startISO, days) {
  for (let offset = 0; offset < days; offset += 1) {
    const date = addDays(startISO, offset);
    if (getISOWeekday(date) === 6) {
      return date;
    }
  }
  throw new Error(`No Saturday found in window starting ${startISO}`);
}

export function getSwedishHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  return [
    holiday('se-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('se-driekoningen', 'holidays.at-drei-koenige', `${year}-01-06`),
    holiday('se-goede-vrijdag', 'holidays.goede-vrijdag', getGoodFriday(year)),
    holiday('se-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('se-tweede-paasdag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('se-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('se-hemelvaartsdag', 'holidays.hemelvaartsdag', getAscensionDay(year)),
    holiday('se-nationale-dag', 'holidays.se-nationale-dag', `${year}-06-06`),
    holiday('se-eerste-pinksterdag', 'holidays.eerste-pinksterdag', addDays(easter, 49)),
    holiday('se-midsommardag', 'holidays.se-midsommardag', saturdayInWindow(`${year}-06-20`, 7)),
    holiday('se-allerheiligen', 'holidays.be-allerheiligen', saturdayInWindow(`${year}-10-31`, 7)),
    holiday('se-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('se-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}
