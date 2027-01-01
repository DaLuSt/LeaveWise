/**
 * Netherlands public holidays.
 *
 * Sources and assumptions (see README for the full discussion):
 * - Officially recognized public holidays (algemeen erkende feestdagen) follow
 *   the Rijksoverheid list. An official holiday is not automatically a paid
 *   day off: the CAO, employment contract or employer policy decides.
 * - Goede Vrijdag is NOT on the official list; many CAOs grant it as a day off.
 *   It therefore defaults to a working day and can be enabled in settings.
 * - Bevrijdingsdag (5 May) uses a configurable yearly policy
 *   (every year / every five years / specified years / never).
 * - Defaults for `defaultNonWorking` are planning assumptions only and can be
 *   overridden per holiday in the settings.
 */

import {
  getEasterSunday,
  getGoodFriday,
  getEasterMonday,
  getAscensionDay,
  getWhitSunday,
  getWhitMonday,
} from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { RIJKSOVERHEID_FEESTDAGEN_URL } from './config.js';
import { getKingsDayDate, isLiberationDayOff, DEFAULT_LIBERATION_POLICY } from './rules.js';

const SOURCE = RIJKSOVERHEID_FEESTDAGEN_URL;

/**
 * Build the list of Dutch holidays for a calendar year.
 * Policy-driven values (Liberation Day) are resolved here; per-holiday user
 * overrides are applied later by the holiday engine.
 *
 * @param {number} year
 * @param {Object} [settings]
 * @param {Object} [settings.liberationDayPolicy] Bevrijdingsdag policy
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getDutchHolidays(year, settings = {}) {
  const liberationPolicy = { ...DEFAULT_LIBERATION_POLICY, ...settings.liberationDayPolicy };
  const liberationOff = isLiberationDayOff(liberationPolicy, year);

  const holidays = [
    {
      id: 'nl-nieuwjaarsdag',
      nameKey: 'holidays.nieuwjaarsdag',
      date: `${year}-01-01`,
      year,
      category: HolidayCategory.NATIONAL,
      official: true,
      defaultNonWorking: true,
    },
    {
      id: 'nl-goede-vrijdag',
      nameKey: 'holidays.goede-vrijdag',
      date: getGoodFriday(year),
      year,
      category: HolidayCategory.NATIONAL,
      official: false,
      defaultNonWorking: false,
    },
    {
      id: 'nl-eerste-paasdag',
      nameKey: 'holidays.eerste-paasdag',
      date: getEasterSunday(year),
      year,
      category: HolidayCategory.NATIONAL,
      official: true,
      defaultNonWorking: true,
    },
    {
      id: 'nl-tweede-paasdag',
      nameKey: 'holidays.tweede-paasdag',
      date: getEasterMonday(year),
      year,
      category: HolidayCategory.NATIONAL,
      official: true,
      defaultNonWorking: true,
    },
    {
      id: 'nl-koningsdag',
      nameKey: 'holidays.koningsdag',
      date: getKingsDayDate(year),
      year,
      category: HolidayCategory.NATIONAL,
      official: true,
      defaultNonWorking: true,
    },
    {
      id: 'nl-bevrijdingsdag',
      nameKey: 'holidays.bevrijdingsdag',
      date: `${year}-05-05`,
      year,
      category: HolidayCategory.NATIONAL,
      official: true,
      defaultNonWorking: liberationOff,
      policyDriven: true,
    },
    {
      id: 'nl-hemelvaartsdag',
      nameKey: 'holidays.hemelvaartsdag',
      date: getAscensionDay(year),
      year,
      category: HolidayCategory.NATIONAL,
      official: true,
      defaultNonWorking: true,
    },
    {
      id: 'nl-eerste-pinksterdag',
      nameKey: 'holidays.eerste-pinksterdag',
      date: getWhitSunday(year),
      year,
      category: HolidayCategory.NATIONAL,
      official: true,
      defaultNonWorking: true,
    },
    {
      id: 'nl-tweede-pinksterdag',
      nameKey: 'holidays.tweede-pinksterdag',
      date: getWhitMonday(year),
      year,
      category: HolidayCategory.NATIONAL,
      official: true,
      defaultNonWorking: true,
    },
    {
      id: 'nl-eerste-kerstdag',
      nameKey: 'holidays.eerste-kerstdag',
      date: `${year}-12-25`,
      year,
      category: HolidayCategory.NATIONAL,
      official: true,
      defaultNonWorking: true,
    },
    {
      id: 'nl-tweede-kerstdag',
      nameKey: 'holidays.tweede-kerstdag',
      date: `${year}-12-26`,
      year,
      category: HolidayCategory.NATIONAL,
      official: true,
      defaultNonWorking: true,
    },
  ];

  return holidays.map((holiday) => ({
    countryCode: 'NL',
    regions: ['*'],
    source: SOURCE,
    ...holiday,
    isNonWorking: holiday.defaultNonWorking,
  }));
}
