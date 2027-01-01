import { addDays, getISOWeekday } from '../../engine/date-utils.js';
import {
  getAscensionDay,
  getEasterMonday,
  getEasterSunday,
  getGoodFriday,
  getWhitMonday,
} from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { chRegions } from './regions.js';
import { SWISS_HOLIDAYS_URL } from './config.js';

const SOURCE = SWISS_HOLIDAYS_URL;
const NAEFELER_FAHRT_SOURCE = 'https://www.gl.ch/portrait/naefelser-fahrt.html/207';
const GENEVA_FAST_SOURCE = 'https://www.ge.ch/vacances-scolaires-jours-feries/jours-feries-officiels';
const FEDERAL_FAST_SOURCE = 'https://www.vd.ch/themes/culture/patrimoine-mobilier-non-cantonal-et-immateriel/patrimoine-immateriel-et-traditions-vivantes/pratiques-sociales/automne/jeune-federal';

function regionCodes(codes) {
  return codes.map((code) => `CH-${code}`);
}

function holiday(id, nameKey, date, regions = ['*'], options = {}) {
  const nationwide = regions.length === 1 && regions[0] === '*';
  return {
    id,
    countryCode: 'CH',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: nationwide ? HolidayCategory.NATIONAL : HolidayCategory.REGIONAL,
    official: true,
    regions,
    defaultNonWorking: true,
    isNonWorking: true,
    source: options.source || SOURCE,
    ...(options.localExceptions ? { localExceptions: true } : {}),
  };
}

function firstWeekdayOfMonth(year, month, isoWeekday) {
  const first = `${year}-${String(month).padStart(2, '0')}-01`;
  return addDays(first, (isoWeekday - getISOWeekday(first) + 7) % 7);
}

function isSunday(iso) {
  return getISOWeekday(iso) === 7;
}

function canCelebrateBoxingDay(year) {
  const weekday = getISOWeekday(`${year}-12-25`);
  return weekday !== 1 && weekday !== 5;
}

export function getNaeflerFahrt(year) {
  const firstThursday = firstWeekdayOfMonth(year, 4, 4);
  const easter = getEasterSunday(year);
  const palmSunday = addDays(easter, -6);
  return firstThursday >= palmSunday && firstThursday <= easter ? addDays(firstThursday, 7) : firstThursday;
}

export function getGenevaFast(year) {
  return addDays(firstWeekdayOfMonth(year, 9, 7), 4);
}

export function getFederalFastMonday(year) {
  return addDays(firstWeekdayOfMonth(year, 9, 7), 15);
}

function getRegionalHolidays(year) {
  const holidays = [
    holiday('ch-2-januari', 'holidays.gb-2-januari', `${year}-01-02`, regionCodes(['ZH', 'BE', 'LU', 'OW', 'NW', 'GL', 'ZG', 'SH', 'SG', 'TG', 'VD', 'VS', 'JU'])),
    holiday('ch-2-januari-lokaal', 'holidays.gb-2-januari', `${year}-01-02`, regionCodes(['AG', 'FR', 'SO']), { localExceptions: true }),
    holiday('ch-driekoningen', 'holidays.at-drei-koenige', `${year}-01-06`, regionCodes(['UR', 'SZ', 'TI'])),
    holiday('ch-instauration-republique', 'holidays.ch-instauration-republique', `${year}-03-01`, regionCodes(['NE'])),
    holiday('ch-josephstag', 'holidays.ch-josephstag', `${year}-03-19`, regionCodes(['UR', 'SZ', 'NW', 'TI', 'VS'])),
    holiday('ch-fahrtsfest', 'holidays.ch-fahrtsfest', getNaeflerFahrt(year), regionCodes(['GL']), { source: NAEFELER_FAHRT_SOURCE }),
    holiday('ch-goede-vrijdag', 'holidays.goede-vrijdag', getGoodFriday(year), regionCodes(['AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE', 'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'UR', 'VD', 'ZG', 'ZH'])),
    holiday('ch-paasmaandag', 'holidays.be-paasmaandag', getEasterMonday(year), regionCodes(['AI', 'AR', 'BE', 'BL', 'BS', 'GE', 'GL', 'GR', 'JU', 'LU', 'NW', 'OW', 'SG', 'SH', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH'])),
    holiday('ch-paasmaandag-lokaal', 'holidays.be-paasmaandag', getEasterMonday(year), regionCodes(['AG', 'FR', 'SO']), { localExceptions: true }),
    holiday('ch-arbeid', 'holidays.be-arbeid', `${year}-05-01`, regionCodes(['ZH', 'BS', 'BL', 'SH', 'TG', 'TI', 'JU', 'NE'])),
    holiday('ch-arbeid-lokaal', 'holidays.be-arbeid', `${year}-05-01`, regionCodes(['AG']), { localExceptions: true }),
    holiday('ch-pinkstermaandag', 'holidays.tweede-pinksterdag', getWhitMonday(year), regionCodes(['AI', 'AR', 'BE', 'BL', 'BS', 'GE', 'GL', 'GR', 'JU', 'LU', 'NW', 'OW', 'SG', 'SH', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH'])),
    holiday('ch-pinkstermaandag-lokaal', 'holidays.tweede-pinksterdag', getWhitMonday(year), regionCodes(['AG', 'FR', 'SO']), { localExceptions: true }),
    holiday('ch-fronleichnam', 'holidays.de-fronleichnam', addDays(getEasterSunday(year), 60), regionCodes(['AI', 'JU', 'LU', 'NW', 'OW', 'SZ', 'TI', 'UR', 'VS', 'ZG'])),
    holiday('ch-fronleichnam-lokaal', 'holidays.de-fronleichnam', addDays(getEasterSunday(year), 60), regionCodes(['AG', 'FR', 'NE', 'SO']), { localExceptions: true }),
    holiday('ch-maria-hemelvaart', 'holidays.de-maria-hemelvaart', `${year}-08-15`, regionCodes(['AI', 'JU', 'LU', 'NW', 'OW', 'SZ', 'TI', 'UR', 'VS', 'ZG'])),
    holiday('ch-maria-hemelvaart-lokaal', 'holidays.de-maria-hemelvaart', `${year}-08-15`, regionCodes(['AG', 'FR', 'SO']), { localExceptions: true }),
    holiday('ch-jeune-genevois', 'holidays.ch-jeune-genevois', getGenevaFast(year), regionCodes(['GE']), { source: GENEVA_FAST_SOURCE }),
    holiday('ch-jeune-federal', 'holidays.ch-jeune-federal', getFederalFastMonday(year), regionCodes(['VD']), { source: FEDERAL_FAST_SOURCE }),
    holiday('ch-allerheiligen', 'holidays.be-allerheiligen', `${year}-11-01`, regionCodes(['AI', 'GL', 'JU', 'LU', 'NW', 'OW', 'SG', 'SZ', 'TI', 'UR', 'VS', 'ZG'])),
    holiday('ch-allerheiligen-lokaal', 'holidays.be-allerheiligen', `${year}-11-01`, regionCodes(['AG', 'FR', 'SO']), { localExceptions: true }),
    holiday('ch-maria-empfaenger', 'holidays.ch-maria-empfaenger', `${year}-12-08`, regionCodes(['AI', 'LU', 'NW', 'OW', 'SZ', 'TI', 'UR', 'VS', 'ZG'])),
    holiday('ch-maria-empfaenger-lokaal', 'holidays.ch-maria-empfaenger', `${year}-12-08`, regionCodes(['AG', 'FR']), { localExceptions: true }),
    holiday('ch-stephanstag', 'holidays.tweede-kerstdag', `${year}-12-26`, regionCodes(['ZH', 'BE', 'LU', 'SZ', 'OW', 'NW', 'GL', 'ZG', 'BS', 'BL', 'SH', 'SG', 'GR', 'TG', 'TI', 'VS'])),
    holiday('ch-stephanstag-lokaal', 'holidays.tweede-kerstdag', `${year}-12-26`, regionCodes(['AG', 'FR', 'SO']), { localExceptions: true }),
    holiday('ch-restauration', 'holidays.ch-restauration', `${year}-12-31`, regionCodes(['GE'])),
    holiday('ch-bruderklausen', 'holidays.ch-bruderklausen', `${year}-09-25`, regionCodes(['OW'])),
    holiday('ch-plebiscite', 'holidays.ch-plebiscite', `${year}-06-23`, regionCodes(['JU'])),
    holiday('ch-sint-pieter-paul', 'holidays.ch-sint-pieter-paul', `${year}-06-29`, regionCodes(['TI'])),
    holiday('ch-mauritius', 'holidays.ch-mauritius', `${year}-09-22`, regionCodes(['AI']), { localExceptions: true }),
  ];

  if (isSunday(`${year}-01-01`)) {
    holidays.push(holiday('ch-2-januari-zondag', 'holidays.gb-2-januari', `${year}-01-02`, regionCodes(['NE', 'GE'])));
  }
  if (isSunday(`${year}-08-01`)) {
    holidays.push(holiday('ch-2-augustus-ge', 'holidays.ch-2-augustus', `${year}-08-02`, regionCodes(['GE'])));
  }
  if (isSunday(`${year}-12-25`)) {
    holidays.push(holiday('ch-stephanstag-zondag', 'holidays.tweede-kerstdag', `${year}-12-26`, regionCodes(['NE', 'GE'])));
  }
  if (canCelebrateBoxingDay(year)) {
    holidays.push(holiday('ch-stephanstag-ur-ai-ar', 'holidays.tweede-kerstdag', `${year}-12-26`, regionCodes(['UR', 'AI', 'AR'])));
  }

  return holidays.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

export function getSwissHolidaysForYear(year, settings = {}) {
  const nationwide = [
    holiday('ch-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('ch-hemelvaartsdag', 'holidays.hemelvaartsdag', getAscensionDay(year)),
    holiday('ch-bundesfeiertag', 'holidays.ch-bundesfeiertag', `${year}-08-01`),
    holiday('ch-eerste-kerstmis', 'holidays.eerste-kerstdag', `${year}-12-25`),
  ];
  const region = settings.region;
  const validRegion = chRegions.some((entry) => entry.code === region);
  const regional = validRegion
    ? getRegionalHolidays(year).filter((entry) => entry.regions.includes(region) && !entry.localExceptions)
    : [];
  return [...nationwide, ...regional].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
}

export function getSwissRegionalHolidays(year) {
  return getRegionalHolidays(year);
}
