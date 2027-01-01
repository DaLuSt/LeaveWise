/**
 * Netherlands regions and regional celebrations.
 *
 * Regional celebrations (such as Carnival in Noord-Brabant and Limburg) are
 * NOT official national public holidays. They are configurable and default to
 * working days; users enable them per region in the settings.
 */

import { getCarnivalTuesday } from '../../engine/easter-calculator.js';
import { HolidayCategory } from '../shared/holiday-schema.js';

export const nlRegions = Object.freeze([
  { code: 'DR', nameKey: 'regions.DR' },
  { code: 'FL', nameKey: 'regions.FL' },
  { code: 'FR', nameKey: 'regions.FR' },
  { code: 'GE', nameKey: 'regions.GE' },
  { code: 'GR', nameKey: 'regions.GR' },
  { code: 'LI', nameKey: 'regions.LI' },
  { code: 'NB', nameKey: 'regions.NB' },
  { code: 'NH', nameKey: 'regions.NH' },
  { code: 'OV', nameKey: 'regions.OV' },
  { code: 'UT', nameKey: 'regions.UT' },
  { code: 'ZE', nameKey: 'regions.ZE' },
  { code: 'ZH', nameKey: 'regions.ZH' },
]);

/** Provinces where Carnival is traditionally celebrated (Noord-Brabant, Limburg). */
export const CARNIVAL_REGION_CODES = Object.freeze(['NB', 'LI']);

/**
 * Regional holidays for a specific region and year.
 * @param {number} year
 * @param {string} regionCode ISO-style province code, e.g. 'NB'
 * @returns {import('../shared/holiday-schema.js').Holiday[]}
 */
export function getDutchRegionHolidays(year, regionCode) {
  if (!CARNIVAL_REGION_CODES.includes(regionCode)) {
    return [];
  }
  return [
    {
      id: 'nl-carnavalsdinsdag',
      countryCode: 'NL',
      nameKey: 'holidays.carnavalsdinsdag',
      date: getCarnivalTuesday(year),
      year,
      category: HolidayCategory.REGIONAL,
      official: false,
      regions: [...CARNIVAL_REGION_CODES],
      defaultNonWorking: false,
      isNonWorking: false,
      source: 'https://www.rijksoverheid.nl/',
    },
  ];
}
