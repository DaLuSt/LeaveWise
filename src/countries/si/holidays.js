import { addDays } from '../../engine/date-utils.js';
import { getEasterSunday, getEasterMonday } from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { SLOVENIA_HOLIDAYS_URL } from './config.js';

const SOURCE = SLOVENIA_HOLIDAYS_URL;

function holiday(id, nameKey, date, nonWorking = true) {
  return {
    id,
    countryCode: 'SI',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: HolidayCategory.NATIONAL,
    official: true,
    regions: ['*'],
    defaultNonWorking: nonWorking,
    isNonWorking: nonWorking,
    source: SOURCE,
  };
}

export function getSlovenianHolidaysForYear(year) {
  const easter = getEasterSunday(year);
  return [
    holiday('si-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('si-tweede-januari', 'holidays.si-tweede-januari', `${year}-01-02`),
    holiday('si-preseren', 'holidays.si-preseren', `${year}-02-08`),
    holiday('si-eerste-paasdag', 'holidays.eerste-paasdag', easter),
    holiday('si-tweede-paasdag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('si-opstand', 'holidays.si-opstand', `${year}-04-27`),
    holiday('si-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('si-tweede-mei', 'holidays.si-tweede-mei', `${year}-05-02`),
    holiday('si-trubar', 'holidays.si-trubar', `${year}-06-08`, false),
    holiday('si-staatsheid', 'holidays.si-staatsheid', `${year}-06-25`),
    holiday('si-triglav', 'holidays.si-triglav', `${year}-08-07`, false),
    holiday('si-olv-hemelvaart', 'holidays.be-olv-hemelvaart', `${year}-08-15`),
    holiday('si-prekmurje', 'holidays.si-prekmurje', `${year}-08-17`, false),
    holiday('si-primorska', 'holidays.si-primorska', `${year}-09-15`, false),
    holiday('si-sport', 'holidays.si-sport', `${year}-09-23`, false),
    holiday('si-soevereiniteit', 'holidays.si-soevereiniteit', `${year}-10-25`, false),
    holiday('si-reformatiedag', 'holidays.si-reformatiedag', `${year}-10-31`),
    holiday('si-allerheiligen', 'holidays.be-allerheiligen', `${year}-11-01`),
    holiday('si-wetenschap', 'holidays.si-wetenschap', `${year}-11-10`, false),
    holiday('si-maister', 'holidays.si-maister', `${year}-11-23`, false),
    holiday('si-eerste-pinksterdag', 'holidays.eerste-pinksterdag', addDays(easter, 49)),
    holiday('si-kerstmis', 'holidays.be-kerstmis', `${year}-12-25`),
    holiday('si-onafhankelijkheid', 'holidays.si-onafhankelijkheid', `${year}-12-26`),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}
