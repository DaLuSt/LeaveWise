/**
 * Austria public holidays (gesetzliche Feiertage).
 *
 * Austria has 13 nationwide public holidays according to the
 * Arbeitsruhegesetz (RIS). All of them apply in every Bundesland. The states
 * additionally observe regional state holidays (Landesfeiertage / Feste der
 * Landespatrone); these are NOT statutory public holidays for employees -
 * they are school-free days and days off for public services. They are
 * exposed separately via getAustrianRegionalHolidaysForYear and default to
 * working days so users can enable them individually.
 *
 * Movable holidays are computed from the Western Easter:
 * - Easter Monday (+1 day)
 * - Ascension Day (+39 days)
 * - Whit Monday (+50 days)
 * - Corpus Christi (+60 days)
 *
 * Notes and limitations:
 * - When a public holiday falls on a weekend there is NO automatic
 *   substitute day in Austria; the original date is kept as-is.
 * - Good Friday is NOT a public holiday in Austria and is therefore not
 *   listed (it is a quiet day, not a day off by law).
 * - One-off holidays (e.g. national celebrations) are NOT included; add them
 *   as custom holidays.
 * - An official holiday is not automatically a paid day off; defaults can be
 *   overridden per holiday in the settings.
 *
 * Definitive source: https://www.ris.bka.gv.at/ (Arbeitsruhegesetz § 7).
 * Verify against the RIS when implementing changes.
 */

import {
  getEasterSunday,
  getEasterMonday,
  getAscensionDay,
  getWhitMonday,
} from '../../engine/easter-calculator.js';
import { addDays } from '../../engine/date-utils.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { AUSTRIA_HOLIDAYS_URL } from './config.js';

const SOURCE = AUSTRIA_HOLIDAYS_URL;

function holiday(id, nameKey, date) {
  return {
    id,
    countryCode: 'AT',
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

/**
 * @param {number} year
 * @returns {import('../shared/holiday-schema.js').Holiday[]} sorted by date
 */
export function getAustrianHolidaysForYear(year) {
  const holidays = [
    holiday('at-neujahr', 'holidays.nieuwjaarsdag', `${year}-01-01`),
    holiday('at-drei-koenige', 'holidays.at-drei-koenige', `${year}-01-06`),
    holiday('at-ostermontag', 'holidays.be-paasmaandag', getEasterMonday(year)),
    holiday('at-arbeit', 'holidays.be-arbeid', `${year}-05-01`),
    holiday('at-himmelfahrt', 'holidays.hemelvaartsdag', getAscensionDay(year)),
    holiday('at-pfingstmontag', 'holidays.tweede-pinksterdag', getWhitMonday(year)),
    holiday('at-fronleichnam', 'holidays.de-fronleichnam', addDays(getEasterSunday(year), 60)),
    holiday('at-maria-himmelfahrt', 'holidays.be-olv-hemelvaart', `${year}-08-15`),
    holiday('at-nationalfeiertag', 'holidays.at-nationalfeiertag', `${year}-10-26`),
    holiday('at-allerheiligen', 'holidays.be-allerheiligen', `${year}-11-01`),
    holiday('at-empfaengnis', 'holidays.es-inmaculada', `${year}-12-08`),
    holiday('at-christtag', 'holidays.be-kerstmis', `${year}-12-25`),
    holiday('at-stefanitag', 'holidays.at-stefanitag', `${year}-12-26`),
  ];

  return holidays.sort((a, b) => a.date.localeCompare(b.date));
}

const REGIONAL_SOURCE = 'https://www.bmb.gv.at/Themen/schule/schulpraxis/termine/feiertage.html';

/**
 * Regional state holidays (Landesfeiertage / Feste der Landespatrone) for a
 * year. These are NOT statutory public holidays under the Arbeitsruhegesetz:
 * they are school-free days and days off for public services in the
 * respective Bundesland. Employees normally work unless the CAO, employment
 * contract or employer provides otherwise. They therefore default to working
 * days and can be enabled individually in the settings.
 * Source: Federal Ministry of Education (bmb.gv.at).
 * @param {number} year
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getAustrianRegionalHolidaysForYear(year) {
  const regional = (id, nameKey, date, regions) => ({
    id,
    countryCode: 'AT',
    nameKey,
    date,
    year,
    category: HolidayCategory.REGIONAL,
    official: false,
    regions,
    defaultNonWorking: false,
    isNonWorking: false,
    source: REGIONAL_SOURCE,
  });
  return [
    regional('at-josefitag', 'holidays.at-josefitag', `${year}-03-19`, ['KA', 'STY', 'TI', 'VO']),
    regional('at-florianitag', 'holidays.at-florianitag', `${year}-05-04`, ['OO']),
    regional('at-rupertstag', 'holidays.at-rupertstag', `${year}-09-24`, ['SB']),
    regional('at-volksabstimmung', 'holidays.at-volksabstimmung', `${year}-10-10`, ['KA']),
    regional('at-martinstag', 'holidays.at-martinstag', `${year}-11-11`, ['BG']),
    regional('at-leopoldstag', 'holidays.at-leopoldstag', `${year}-11-15`, ['WI', 'NO']),
  ];
}
