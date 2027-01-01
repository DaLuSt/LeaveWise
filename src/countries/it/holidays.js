import { getEasterMonday } from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { ITALY_HOLIDAYS_URL, ITALY_SAN_FRANCESCO_URL } from './config.js';

function holiday(id, nameKey, date, source = ITALY_HOLIDAYS_URL) {
  return {
    id,
    countryCode: 'IT',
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

export function getItalianHolidaysForYear(year) {
  const holidays = [
    holiday('it-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('it-driekoningen', 'holidays.at-drei-koenige', `${year}-01-06`),
    holiday('it-paasmaandag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('it-bevrijdingsdag', 'holidays.it-bevrijdingsdag', `${year}-04-25`),
    holiday('it-arbeid', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('it-republiekdag', 'holidays.it-republiekdag', `${year}-06-02`),
    holiday('it-ferragosto', 'holidays.it-ferragosto', `${year}-08-15`),
    holiday('it-allerheiligen', 'holidays.be-allerheiligen', `${year}-11-01`),
    holiday('it-immaculata', 'holidays.it-immaculata', `${year}-12-08`),
    holiday('it-eerste-kerstdag', 'holidays.eerste-kerstdag', `${year}-12-25`),
    holiday('it-tweede-kerstdag', 'holidays.it-santo-stefano', `${year}-12-26`),
  ];

  if (year >= 2026) {
    holidays.push(
      holiday('it-san-francesco', 'holidays.it-san-francesco', `${year}-10-04`, ITALY_SAN_FRANCESCO_URL),
    );
  }

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}
