import { getGoodFriday } from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { MALTA_HOLIDAYS_URL } from './config.js';

const SOURCE = MALTA_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'MT',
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

export function getMalteseHolidaysForYear(year) {
  const holidays = [
    holiday('mt-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('mt-sint-paulus', 'holidays.mt-sint-paulus', `${year}-02-10`),
    holiday('mt-sint-jozef', 'holidays.mt-sint-jozef', `${year}-03-19`),
    holiday('mt-vrijheidsdag', 'holidays.mt-vrijheidsdag', `${year}-03-31`),
    holiday('mt-goede-vrijdag', 'holidays.goede-vrijdag', getGoodFriday(year)),
    holiday('mt-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('mt-sette-giugno', 'holidays.mt-sette-giugno', `${year}-06-07`),
    holiday('mt-sint-petrus-paulus', 'holidays.mt-sint-petrus-paulus', `${year}-06-29`),
    holiday('mt-olv-hemelvaart', 'holidays.be-olv-hemelvaart', `${year}-08-15`),
    holiday('mt-overwinning', 'holidays.mt-overwinning', `${year}-09-08`),
    holiday('mt-onafhankelijkheid', 'holidays.mt-onafhankelijkheid', `${year}-09-21`),
    holiday('mt-onbevlekte-ontvangenis', 'holidays.mt-onbevlekte-ontvangenis', `${year}-12-08`),
    holiday('mt-republiekdag', 'holidays.mt-republiekdag', `${year}-12-13`),
    holiday('mt-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
