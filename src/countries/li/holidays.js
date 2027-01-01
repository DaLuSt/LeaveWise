import { addDays } from '../../engine/date-utils.js';
import {
  getAscensionDay,
  getEasterMonday,
  getEasterSunday,
  getGoodFriday,
  getWhitMonday,
} from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { LIECHTENSTEIN_BANK_HOLIDAYS_URL, LIECHTENSTEIN_HOLIDAYS_URL } from './config.js';

function statutoryHoliday(id, nameKey, date) {
  return {
    id,
    countryCode: 'LI',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: HolidayCategory.NATIONAL,
    official: true,
    regions: ['*'],
    defaultNonWorking: true,
    isNonWorking: true,
    statutory: true,
    source: LIECHTENSTEIN_HOLIDAYS_URL,
  };
}

function optionalHoliday(id, nameKey, date, options = {}) {
  return {
    id,
    countryCode: 'LI',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: HolidayCategory.NATIONAL,
    official: !options.bankHoliday,
    regions: ['*'],
    defaultNonWorking: false,
    isNonWorking: false,
    statutory: false,
    ...(options.bankHoliday ? { bankHoliday: true } : { collectiveAgreement: true }),
    source: LIECHTENSTEIN_BANK_HOLIDAYS_URL,
  };
}

export function getLiechtensteinHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  return [
    statutoryHoliday('li-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    optionalHoliday('li-berchtoldstag', 'holidays.li-berchtoldstag', `${year}-01-02`, { bankHoliday: true }),
    statutoryHoliday('li-driekoningen', 'holidays.at-drei-koenige', `${year}-01-06`),
    optionalHoliday('li-lichtmess', 'holidays.li-lichtmess', `${year}-02-02`),
    optionalHoliday('li-josephstag', 'holidays.ch-josephstag', `${year}-03-19`),
    optionalHoliday('li-fasnachtsdienstag', 'holidays.li-fasnachtsdienstag', addDays(easter, -47), { bankHoliday: true }),
    optionalHoliday('li-goede-vrijdag', 'holidays.goede-vrijdag', getGoodFriday(year), { bankHoliday: true }),
    statutoryHoliday('li-paasmaandag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    statutoryHoliday('li-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    statutoryHoliday('li-hemelvaartsdag', 'holidays.hemelvaartsdag', getAscensionDay(year)),
    statutoryHoliday('li-pinkstermaandag', 'holidays.tweede-pinksterdag', getWhitMonday(year)),
    statutoryHoliday('li-fronleichnam', 'holidays.de-fronleichnam', addDays(easter, 60)),
    statutoryHoliday('li-maria-hemelvaart', 'holidays.de-maria-hemelvaart', `${year}-08-15`),
    statutoryHoliday('li-maria-geburt', 'holidays.li-maria-geburt', `${year}-09-08`),
    statutoryHoliday('li-allerheiligen', 'holidays.be-allerheiligen', `${year}-11-01`),
    statutoryHoliday('li-maria-empfaenger', 'holidays.ch-maria-empfaenger', `${year}-12-08`),
    optionalHoliday('li-kerstavond', 'holidays.li-kerstavond', `${year}-12-24`, { bankHoliday: true }),
    statutoryHoliday('li-eerste-kerstmis', 'holidays.eerste-kerstdag', `${year}-12-25`),
    statutoryHoliday('li-tweede-kerstdag', 'holidays.tweede-kerstdag', `${year}-12-26`),
    optionalHoliday('li-silvester', 'holidays.li-silvester', `${year}-12-31`, { bankHoliday: true }),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}
