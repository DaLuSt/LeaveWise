/**
 * France public holidays (jours fériés).
 *
 * 11 national public holidays. In Alsace-Moselle (region code ALS) there are
 * two additional holidays: Saint-Étienne (26 December) and Good Friday.
 *
 * Rule: a public holiday falling in a weekend is in principle NOT replaced
 * in France (unless a collective agreement provides otherwise) — unlike the
 * United Kingdom. This is not modelled automatically.
 *
 * Source: service-public.gouv.fr (F2405) and the data.gouv.fr dataset.
 * As everywhere: an official holiday is not automatically a paid day off;
 * defaults can be overridden per holiday in the settings.
 */

import {
  getGoodFriday,
  getEasterMonday,
  getAscensionDay,
  getWhitMonday,
} from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { FRANKRIJK_FEESTDAGEN_URL } from './config.js';

const SOURCE = FRANKRIJK_FEESTDAGEN_URL;

function holiday(id, nameKey, date, year, regions = ['*']) {
  return {
    id,
    countryCode: 'FR',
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
 * @param {Object} [settings] with optional `region` ('ALS' for Alsace-Moselle)
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getFrenchHolidays(year, settings = {}) {
  const national = [
    holiday('fr-nieuwjaarsdag', 'holidays.nieuwjaarsdag', `${year}-01-01`, year),
    holiday('fr-paasmaandag', 'holidays.be-paasmaandag', getEasterMonday(year), year),
    holiday('fr-arbeid', 'holidays.be-arbeid', `${year}-05-01`, year),
    holiday('fr-victoire-1945', 'holidays.fr-victoire-1945', `${year}-05-08`, year),
    holiday('fr-hemelvaartsdag', 'holidays.hemelvaartsdag', getAscensionDay(year), year),
    holiday('fr-pinkstermaandag', 'holidays.tweede-pinksterdag', getWhitMonday(year), year),
    holiday('fr-nationale-feestdag', 'holidays.fr-nationale-feestdag', `${year}-07-14`, year),
    holiday('fr-assomption', 'holidays.de-maria-hemelvaart', `${year}-08-15`, year),
    holiday('fr-toussaint', 'holidays.be-allerheiligen', `${year}-11-01`, year),
    holiday('fr-wapenstilstand', 'holidays.be-wapenstilstand', `${year}-11-11`, year),
    holiday('fr-kerstmis', 'holidays.be-kerstmis', `${year}-12-25`, year),
  ];

  const alsaceMoselle = settings.region === 'ALS' ? getFrenchRegionalHolidays(year) : [];

  return [...national, ...alsaceMoselle];
}

/**
 * All regional holidays for a year (Alsace-Moselle). The settings UI uses
 * this list to let users enable the individual days without selecting the
 * region first.
 * @param {number} year
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getFrenchRegionalHolidays(year) {
  return [
    holiday('fr-goede-vrijdag', 'holidays.goede-vrijdag', getGoodFriday(year), year, ['ALS']),
    holiday('fr-saint-etienne', 'holidays.fr-saint-etienne', `${year}-12-26`, year, ['ALS']),
  ];
}
