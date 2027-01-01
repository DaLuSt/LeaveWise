/**
 * Belgium public holidays (wettelijke feestdagen).
 *
 * Source: belgium.be (FOD Werkgelegenheid, Arbeid en Sociaal Overleg).
 * Belgium has 10 statutory public holidays. Pinksteren (Whit Sunday) always
 * falls on a Sunday and is therefore listed alongside Pinkstermaandag for
 * completeness, just like the NL module lists both Easter and Whit days.
 *
 * Employment notes:
 * - A holiday falling on a Sunday or non-working day can entitle the employee
 *   to a replacement day, but that is set per sector or company. This is NOT
 *   an automatic engine rule; it can be modelled through configurable
 *   policies/custom days.
 * - 15 November (Koningsfeest) only applies to federal government services and
 *   is therefore NOT included as a national holiday.
 * - Good Friday is NOT an official public holiday in Belgium.
 *
 * As with every country module, an official holiday is not automatically a
 * paid day off: the CAO, employment contract or employer policy decides. All
 * defaults can be overridden per holiday in the settings.
 */

import { getEasterSunday, getEasterMonday, getAscensionDay, getWhitSunday, getWhitMonday } from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';
import { BELGIUM_FEESTDAGEN_URL } from './config.js';

const SOURCE = BELGIUM_FEESTDAGEN_URL;

/**
 * @param {number} year
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getBelgianHolidays(year) {
  const holidays = [
    {
      id: 'be-nieuwjaarsdag',
      nameKey: 'holidays.nieuwjaarsdag',
      date: `${year}-01-01`,
      year,
    },
    {
      id: 'be-paasmaandag',
      nameKey: 'holidays.be-paasmaandag',
      date: getEasterMonday(year),
      year,
    },
    {
      id: 'be-arbeid',
      nameKey: 'holidays.be-arbeid',
      date: `${year}-05-01`,
      year,
    },
    {
      id: 'be-hemelvaartsdag',
      nameKey: 'holidays.hemelvaartsdag',
      date: getAscensionDay(year),
      year,
    },
    {
      id: 'be-eerste-pinksterdag',
      nameKey: 'holidays.eerste-pinksterdag',
      date: getWhitSunday(year),
      year,
    },
    {
      id: 'be-tweede-pinksterdag',
      nameKey: 'holidays.tweede-pinksterdag',
      date: getWhitMonday(year),
      year,
    },
    {
      id: 'be-nationale-feestdag',
      nameKey: 'holidays.be-nationale-feestdag',
      date: `${year}-07-21`,
      year,
    },
    {
      id: 'be-olv-hemelvaart',
      nameKey: 'holidays.be-olv-hemelvaart',
      date: `${year}-08-15`,
      year,
    },
    {
      id: 'be-allerheiligen',
      nameKey: 'holidays.be-allerheiligen',
      date: `${year}-11-01`,
      year,
    },
    {
      id: 'be-wapenstilstand',
      nameKey: 'holidays.be-wapenstilstand',
      date: `${year}-11-11`,
      year,
    },
    {
      id: 'be-kerstmis',
      nameKey: 'holidays.be-kerstmis',
      date: `${year}-12-25`,
      year,
    },
  ];

  return holidays.map((holiday) => ({
    countryCode: 'BE',
    category: HolidayCategory.NATIONAL,
    official: true,
    regions: ['*'],
    defaultNonWorking: true,
    isNonWorking: true,
    source: SOURCE,
    ...holiday,
  }));
}
