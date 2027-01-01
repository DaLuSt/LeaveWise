/**
 * Spain public holidays (fiestas laborables).
 *
 * This module provides:
 * - 10 permanent national holidays, valid in all of Spain. Nine of them are
 *   fixed dates; Good Friday (Viernes Santo) moves with the Western Easter.
 * - the statutory autonomous-community day of each region, added when
 *   `settings.region` selects one of the regions in `regions.js`.
 *   Cataluña additionally observes Sant Esteve (26 December).
 *   Castilla-La Mancha (CM) and País Vasco (PV) have no fixed statutory
 *   community day in the labor calendar, so they add no regional holiday.
 *
 * Notes and limitations (verified against the BOE labor calendar model):
 * - When a national holiday falls on a Sunday, each autonomous community may
 *   choose an alternative or move it to the following Monday. Those annual
 *   substitutes are NOT hardcoded; they are decided per year in the BOE.
 * - Substitutable and regional days that vary per year are NOT included:
 *   Maundy Thursday (Jueves Santo), Corpus Christi, Saint Joseph (19 March)
 *   versus Saint James (25 July) choices, Easter Monday in some regions,
 *   municipal (local) holidays, Canary island days, and the Islamic holidays
 *   of Ceuta and Melilla. Add them as custom holidays for your own region.
 * - An official holiday is not automatically a paid day off; defaults can be
 *   overridden per holiday in the settings.
 *
 * Definitive source: https://www.boe.es/ (annual labor calendar resolution).
 * Verify against the BOE when implementing changes.
 */

import { getGoodFriday } from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { esRegions } from './regions.js';
import { ESPANA_FIESTAS_URL } from './config.js';

const SOURCE = ESPANA_FIESTAS_URL;

function holiday(id, nameKey, date, regions = ['*']) {
  const nationwide = regions.length === 1 && regions[0] === '*';
  return {
    id,
    countryCode: 'ES',
    nameKey,
    date,
    year: Number(date.slice(0, 4)),
    category: nationwide ? HolidayCategory.NATIONAL : HolidayCategory.REGIONAL,
    official: true,
    regions,
    defaultNonWorking: true,
    isNonWorking: true,
    source: SOURCE,
  };
}

/**
 * Statutory autonomous-community days (fixed dates, set by each region's
 * statute). CM and PV have no fixed community day and are intentionally
 * absent. Region-specific days that vary per year are not included (see the
 * module documentation).
 * @returns {Array<{id: string, nameKey: string, month: number, day: number, regions: string[]}>}
 */
const REGIONAL_DAYS = [
  { id: 'es-andalucia', nameKey: 'holidays.es-andalucia', month: 2, day: 28, regions: ['AN'] },
  { id: 'es-san-jorge', nameKey: 'holidays.es-san-jorge', month: 4, day: 23, regions: ['AR'] },
  { id: 'es-asturias', nameKey: 'holidays.es-asturias', month: 9, day: 8, regions: ['AS'] },
  { id: 'es-baleares', nameKey: 'holidays.es-baleares', month: 3, day: 1, regions: ['IB'] },
  { id: 'es-canarias', nameKey: 'holidays.es-canarias', month: 5, day: 30, regions: ['CN'] },
  { id: 'es-cantabria', nameKey: 'holidays.es-cantabria', month: 7, day: 28, regions: ['CB'] },
  { id: 'es-castilla-leon', nameKey: 'holidays.es-castilla-leon', month: 4, day: 23, regions: ['CL'] },
  { id: 'es-diada', nameKey: 'holidays.es-diada', month: 9, day: 11, regions: ['CT'] },
  { id: 'es-sant-esteve', nameKey: 'holidays.es-sant-esteve', month: 12, day: 26, regions: ['CT'] },
  { id: 'es-extremadura', nameKey: 'holidays.es-extremadura', month: 9, day: 8, regions: ['EX'] },
  { id: 'es-galicia', nameKey: 'holidays.es-galicia', month: 7, day: 25, regions: ['GA'] },
  { id: 'es-madrid', nameKey: 'holidays.es-madrid', month: 5, day: 2, regions: ['MD'] },
  { id: 'es-murcia', nameKey: 'holidays.es-murcia', month: 6, day: 9, regions: ['MC'] },
  { id: 'es-navarra', nameKey: 'holidays.es-navarra', month: 12, day: 3, regions: ['NV'] },
  { id: 'es-rioja', nameKey: 'holidays.es-rioja', month: 6, day: 9, regions: ['RV'] },
  { id: 'es-valencia', nameKey: 'holidays.es-valencia', month: 10, day: 9, regions: ['VC'] },
  { id: 'es-ceuta', nameKey: 'holidays.es-ceuta', month: 9, day: 2, regions: ['CE'] },
  { id: 'es-melilla', nameKey: 'holidays.es-melilla', month: 9, day: 17, regions: ['ML'] },
];

function pad(value) {
  return String(value).padStart(2, '0');
}

/**
 * @param {number} year
 * @param {Object} [settings] with optional `region` (see regions.js)
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getSpanishHolidaysForYear(year, settings = {}) {
  const nationwide = [
    holiday('es-ano-nuevo', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('es-reyes', 'holidays.es-reyes', `${year}-01-06`),
    holiday('es-viernes-santo', 'holidays.goede-vrijdag', getGoodFriday(year)),
    holiday('es-trabajo', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('es-asuncion', 'holidays.be-olv-hemelvaart', `${year}-08-15`),
    holiday('es-fiesta-nacional', 'holidays.es-fiesta-nacional', `${year}-10-12`),
    holiday('es-todos-santos', 'holidays.be-allerheiligen', `${year}-11-01`),
    holiday('es-constitucion', 'holidays.es-constitucion', `${year}-12-06`),
    holiday('es-inmaculada', 'holidays.es-inmaculada', `${year}-12-08`),
    holiday('es-navidad', 'holidays.be-kerstmis', `${year}-12-25`),
  ];

  const region = settings.region;
  const isValidRegion = esRegions.some((entry) => entry.code === region);
  const regional = isValidRegion
    ? getSpanishRegionalHolidaysForYear(year).filter((entry) => entry.regions.includes(region))
    : [];

  return [...nationwide, ...regional];
}

/**
 * All statutory autonomous-community days for a year, across all regions.
 * The settings UI uses this list to let users enable individual regional
 * days without selecting a region first.
 * @param {number} year
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getSpanishRegionalHolidaysForYear(year) {
  return REGIONAL_DAYS.map((entry) =>
    holiday(entry.id, entry.nameKey, `${year}-${pad(entry.month)}-${pad(entry.day)}`, entry.regions),
  );
}
