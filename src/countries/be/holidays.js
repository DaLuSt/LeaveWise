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
 *   is therefore NOT included as a national holiday. The German-speaking
 *   Community day also falls on 15 November and is listed separately as a
 *   regional celebration (see getBelgianRegionalHolidaysForYear).
 * - Community/region celebration days (Irisfeest, Flemish, French and
 *   German-speaking Community days) are NOT statutory holidays for the
 *   private sector; they apply to government services and schools of the
 *   respective community. They are exposed separately via
 *   getBelgianRegionalHolidaysForYear and default to working days.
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

const REGIONAL_SOURCE = 'https://www.digileaps.be/kalender/feestdagen-belgie/';

/**
 * Community and region celebration days for a year. These are NOT statutory
 * public holidays for the private sector: they only apply to government
 * services and schools of the respective community or region (Irisfeest in
 * the Brussels-Capital Region, the Flemish, French and German-speaking
 * Community days). They default to working days and can be enabled
 * individually in the settings.
 * @param {number} year
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getBelgianRegionalHolidaysForYear(year) {
  const regional = (id, nameKey, date, regions) => ({
    id,
    countryCode: 'BE',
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
    regional('be-irisfeest', 'holidays.be-irisfeest', `${year}-05-08`, ['BRU']),
    regional('be-vlaamse-gemeenschap', 'holidays.be-vlaamse-gemeenschap', `${year}-07-11`, ['VLG']),
    regional('be-franse-gemeenschap', 'holidays.be-franse-gemeenschap', `${year}-09-27`, ['FRG']),
    regional('be-duitstalige-gemeenschap', 'holidays.be-duitstalige-gemeenschap', `${year}-11-15`, ['DIG']),
  ];
}
