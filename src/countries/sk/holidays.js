import { getEasterSunday, getGoodFriday, getEasterMonday } from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import {
  SLOVAKIA_NBS_HOLIDAYS_URL,
  SLOVAKIA_2026_HOLIDAYS_URL,
} from './config.js';

const SOURCE = SLOVAKIA_NBS_HOLIDAYS_URL;

function holiday(id, nameKey, date, options = {}) {
  const nonWorking = options.nonWorking !== false;
  return {
    id,
    countryCode: 'SK',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: HolidayCategory.NATIONAL,
    official: true,
    regions: ['*'],
    defaultNonWorking: nonWorking,
    isNonWorking: nonWorking,
    source: options.source || SOURCE,
  };
}

export function getSlovakHolidaysForYear(year) {
  const temporaryWorkingDays = year === 2026;
  const holidays = [
    holiday('sk-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('sk-driekoningen', 'holidays.at-drei-koenige', `${year}-01-06`),
    holiday('sk-goede-vrijdag', 'holidays.goede-vrijdag', getGoodFriday(year)),
    holiday('sk-paasmaandag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('sk-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('sk-overwinning', 'holidays.sk-overwinning', `${year}-05-08`, {
      nonWorking: !temporaryWorkingDays,
      source: temporaryWorkingDays ? SLOVAKIA_2026_HOLIDAYS_URL : SOURCE,
    }),
    holiday('sk-cyrillus', 'holidays.bg-cyrillus', `${year}-07-05`),
    holiday('sk-snp', 'holidays.sk-snp', `${year}-08-29`),
    holiday('sk-grondwet', 'holidays.sk-grondwet', `${year}-09-01`, {
      nonWorking: year < 2024,
    }),
    holiday('sk-olv-zeven-smarten', 'holidays.sk-olv-zeven-smarten', `${year}-09-15`, {
      nonWorking: !temporaryWorkingDays,
      source: temporaryWorkingDays ? SLOVAKIA_2026_HOLIDAYS_URL : SOURCE,
    }),
    holiday('sk-allerheiligen', 'holidays.be-allerheiligen', `${year}-11-01`),
    holiday('sk-vrijheid-democratie', 'holidays.sk-vrijheid-democratie', `${year}-11-17`, {
      nonWorking: year < 2025,
    }),
    holiday('sk-kerstavond', 'holidays.sk-kerstavond', `${year}-12-24`),
    holiday('sk-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('sk-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
  ];
  if (year >= 2021) {
    holidays.push(holiday('sk-tsjecho-slowakije', 'holidays.sk-tsjecho-slowakije', `${year}-10-28`, {
      nonWorking: false,
    }));
  }
  return holidays.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}
