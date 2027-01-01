/**
 * Germany public holidays (gesetzliche Feiertage).
 *
 * Germany has NO single nationwide holiday list: holidays are regulated per
 * Bundesland. This module provides:
 * - 9 holidays that are statutory in ALL 16 states (nationwide);
 * - state-specific holidays, added when `settings.region` selects a Bundesland
 *   (ISO-style codes from `regions.js`);
 * - one-off holidays (e.g. Berlin 8 May 2020 and 2025), included only in the
 *   years they applied and only for the region where they applied.
 *
 * Notes and limitations:
 * - Some state holidays apply only in parts of a state (e.g. Fronleichnam in
 *   parts of BY/SN/TH, Mariä Himmelfahrt in parts of BY). The module applies
 *   them at state level; municipal holidays (e.g. Friedensfest Augsburg) are
 *   NOT supported.
 * - Easter Sunday and Whit Sunday are always Sundays and are therefore not
 *   listed separately, just like the other Sunday-based rules in Germany.
 * - As everywhere: an official holiday is not automatically a paid day off;
 *   defaults can be overridden per holiday in the settings.
 *
 * Definitive sources are the laws of the individual Bundesländer; verify
 * against them when implementing changes.
 */

import {
  getEasterSunday,
  getGoodFriday,
  getEasterMonday,
  getAscensionDay,
  getWhitMonday,
} from '../../engine/easter-calculator.js';
import { addDays } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { deRegions } from './regions.js';
import { DEUTSCHLAND_FEESTDAGEN_URL } from './config.js';

const SOURCE = DEUTSCHLAND_FEESTDAGEN_URL;

/** Years in which Berlin celebrated a one-off Liberation Day (8 May). */
const BERLIN_ONE_OFF_YEARS = [2020, 2025];

/**
 * Buß- und Bettag (Day of Repentance and Prayer, Sachsen only):
 * the Wednesday on or before 22 November.
 * @param {number} year
 * @returns {string} ISO date
 */
export function getBussUndBettag(year) {
  const nov22 = new Date(Date.UTC(year, 10, 22));
  const weekday = nov22.getUTCDay(); // 0 = Sunday ... 3 = Wednesday
  const diff = (weekday - 3 + 7) % 7;
  return addDays(`${year}-11-22`, -diff);
}

function holiday(id, nameKey, date, year, regions = ['*']) {
  return {
    id,
    countryCode: 'DE',
    nameKey,
    date,
    year,
    category: HolidayCategory.NATIONAL,
    official: true,
    regions,
    defaultNonWorking: true,
    isNonWorking: true,
    source: SOURCE,
  };
}

/**
 * @param {number} year
 * @param {Object} [settings] with optional `region` (Bundesland code)
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getGermanHolidays(year, settings = {}) {
  const nationwide = [
    holiday('de-neujahr', 'holidays.nieuwjaarsdag', `${year}-01-01`, year),
    holiday('de-karfreitag', 'holidays.goede-vrijdag', getGoodFriday(year), year),
    holiday('de-ostermontag', 'holidays.tweede-paasdag', getEasterMonday(year), year),
    holiday('de-arbeid', 'holidays.be-arbeid', `${year}-05-01`, year),
    holiday('de-hemelvaartsdag', 'holidays.hemelvaartsdag', getAscensionDay(year), year),
    holiday('de-pinkstermaandag', 'holidays.tweede-pinksterdag', getWhitMonday(year), year),
    holiday('de-eenheid', 'holidays.de-eenheid', `${year}-10-03`, year),
    holiday('de-eerste-kerst', 'holidays.eerste-kerstdag', `${year}-12-25`, year),
    holiday('de-tweede-kerst', 'holidays.tweede-kerstdag', `${year}-12-26`, year),
  ];

  const region = settings.region;
  const isValidRegion = deRegions.some((entry) => entry.code === region);
  const regional = isValidRegion
    ? getGermanRegionalHolidays(year).filter((entry) => entry.regions.includes(region))
    : [];

  return [...nationwide, ...regional];
}

/**
 * All state-specific holidays for a year, across all Bundesländer, including
 * the one-off Berlin Liberation Day in the years it applied. The settings UI
 * uses this list to let users enable individual regional days without
 * selecting a Bundesland first.
 * @param {number} year
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getGermanRegionalHolidays(year) {
  const easter = getEasterSunday(year);
  const regional = [
    { id: 'de-driekoningen', nameKey: 'holidays.de-driekoningen', date: `${year}-01-06`, regions: ['BW', 'BY', 'ST'] },
    { id: 'de-fronleichnam', nameKey: 'holidays.de-fronleichnam', date: addDays(easter, 60), regions: ['HE', 'NW', 'RP', 'SL', 'BY', 'SN', 'TH'] },
    { id: 'de-maria-hemelvaart', nameKey: 'holidays.de-maria-hemelvaart', date: `${year}-08-15`, regions: ['SL', 'BY'] },
    { id: 'de-reformatiedag', nameKey: 'holidays.de-reformatiedag', date: `${year}-10-31`, regions: ['BB', 'MV', 'SN', 'ST', 'TH'] },
    { id: 'de-allerheiligen', nameKey: 'holidays.be-allerheiligen', date: `${year}-11-01`, regions: ['BW', 'BY', 'NW', 'RP', 'SL'] },
    { id: 'de-buss-und-bettag', nameKey: 'holidays.de-buss-und-bettag', date: getBussUndBettag(year), regions: ['SN'] },
  ].map((entry) => holiday(entry.id, entry.nameKey, entry.date, year, entry.regions));

  if (BERLIN_ONE_OFF_YEARS.includes(year)) {
    regional.push(holiday('de-bevrijdingsdag-berlin', 'holidays.de-bevrijdingsdag-berlin', `${year}-05-08`, year, ['BE']));
  }
  return regional;
}
