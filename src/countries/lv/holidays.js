import { getEasterSunday } from '../../engine/easter-calculator.js';
import { addDays, getISOWeekday, isWeekend } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { LATVIA_HOLIDAYS_URL } from './config.js';

const SOURCE = LATVIA_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'LV',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: HolidayCategory.NATIONAL,
    official: true,
    regions: ['*'],
    defaultNonWorking: true,
    isNonWorking: true,
    source: SOURCE,
    isSubstitute: false,
  };
}

function secondSundayOfMay(year) {
  const may1 = `${year}-05-01`;
  const firstSunday = addDays(may1, (7 - getISOWeekday(may1)) % 7);
  return addDays(firstSunday, 7);
}

function substitute(entry) {
  const date = addDays(entry.date, getISOWeekday(entry.date) === 6 ? 2 : 1);
  return {
    ...entry,
    id: `${entry.id}-vervanging`,
    date,
    year: Number(date.slice(0, 4)),
    isSubstitute: true,
  };
}

export function getLatvianHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  const holidays = [
    holiday('lv-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('lv-goede-vrijdag', 'holidays.goede-vrijdag', addDays(easter, -2)),
    holiday('lv-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('lv-tweede-paasdag', 'holidays.be-paasmaandag', addDays(easter, 1)),
    holiday('lv-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('lv-onafhankelijkheid', 'holidays.lv-onafhankelijkheid', `${year}-05-04`),
    holiday('lv-moedersdag', 'holidays.lv-moedersdag', secondSundayOfMay(year)),
    holiday('lv-pinksteren', 'holidays.eerste-pinksterdag', addDays(easter, 49)),
    holiday('lv-ligo', 'holidays.lv-ligo', `${year}-06-23`),
    holiday('lv-jani', 'holidays.lv-jani', `${year}-06-24`),
    holiday('lv-proclamatie', 'holidays.lv-proclamatie', `${year}-11-18`),
    holiday('lv-kerstavond', 'holidays.lv-kerstavond', `${year}-12-24`),
    holiday('lv-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('lv-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
    holiday('lv-oudjaarsdag', 'holidays.lv-oudjaarsdag', `${year}-12-31`),
  ];
  const result = [];

  for (const entry of holidays) {
    result.push(entry);
    if (['lv-onafhankelijkheid', 'lv-proclamatie'].includes(entry.id) && isWeekend(entry.date)) {
      result.push(substitute(entry));
    }
  }

  return result.sort((a, b) => a.date.localeCompare(b.date));
}
