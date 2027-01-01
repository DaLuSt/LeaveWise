/**
 * Country registry.
 *
 * Only countries with a complete, tested module are registered. Unsupported
 * countries are never silently enabled: requesting one throws an error.
 * New countries (BE, DE, GB, FR, ...) can be added by implementing the
 * country interface and registering the module here.
 */

import { validateCountryConfig, validateCountryHolidays } from './country-interface.js';
import { nlConfig } from './nl/config.js';
import { getDutchHolidays } from './nl/holidays.js';
import { nlRegions, getDutchRegionHolidays } from './nl/regions.js';
import { beConfig } from './be/config.js';
import { getBelgianHolidays, getBelgianRegionalHolidaysForYear } from './be/holidays.js';
import { beRegions } from './be/regions.js';
import { deConfig } from './de/config.js';
import { deRegions } from './de/regions.js';
import { getGermanHolidays, getGermanRegionalHolidays } from './de/holidays.js';
import { frConfig } from './fr/config.js';
import { frRegions } from './fr/regions.js';
import { getFrenchHolidays, getFrenchRegionalHolidays } from './fr/holidays.js';
import { gbConfig } from './gb/config.js';
import { gbRegions } from './gb/regions.js';
import { getBritishHolidaysForYear, getBritishRegionalHolidays } from './gb/holidays.js';
import { esConfig } from './es/config.js';
import { esRegions } from './es/regions.js';
import { getSpanishHolidaysForYear, getSpanishRegionalHolidaysForYear } from './es/holidays.js';
import { atConfig } from './at/config.js';
import { getAustrianHolidaysForYear, getAustrianRegionalHolidaysForYear } from './at/holidays.js';
import { atRegions } from './at/regions.js';
import { bgConfig } from './bg/config.js';
import { getBulgarianHolidaysForYear } from './bg/holidays.js';
import { hrConfig } from './hr/config.js';
import { getCroatianHolidaysForYear } from './hr/holidays.js';
import { cyConfig } from './cy/config.js';
import { getCypriotHolidaysForYear } from './cy/holidays.js';
import { czConfig } from './cz/config.js';
import { getCzechHolidaysForYear } from './cz/holidays.js';
import { dkConfig } from './dk/config.js';
import { getDanishHolidaysForYear } from './dk/holidays.js';
import { eeConfig } from './ee/config.js';
import { getEstonianHolidaysForYear } from './ee/holidays.js';
import { fiConfig } from './fi/config.js';
import { getFinnishHolidaysForYear } from './fi/holidays.js';
import { grConfig } from './gr/config.js';
import { getGreekHolidaysForYear } from './gr/holidays.js';
import { huConfig } from './hu/config.js';
import { getHungarianHolidaysForYear } from './hu/holidays.js';
import { ieConfig } from './ie/config.js';
import { getIrishHolidaysForYear } from './ie/holidays.js';
import { isConfig } from './is/config.js';
import { getIcelandicHolidaysForYear } from './is/holidays.js';
import { itConfig } from './it/config.js';
import { getItalianHolidaysForYear } from './it/holidays.js';
import { lvConfig } from './lv/config.js';
import { getLatvianHolidaysForYear } from './lv/holidays.js';
import { ltConfig } from './lt/config.js';
import { getLithuanianHolidaysForYear } from './lt/holidays.js';
import { luConfig } from './lu/config.js';
import { getLuxembourgishHolidaysForYear } from './lu/holidays.js';
import { mtConfig } from './mt/config.js';
import { getMalteseHolidaysForYear } from './mt/holidays.js';
import { noConfig } from './no/config.js';
import { getNorwegianHolidaysForYear } from './no/holidays.js';
import { plConfig } from './pl/config.js';
import { getPolishHolidaysForYear } from './pl/holidays.js';
import { ptConfig } from './pt/config.js';
import {
  getPortugueseHolidaysForYear,
  getPortugueseRegionalHolidaysForYear,
  getPortugueseRegionHolidays,
} from './pt/holidays.js';
import { ptRegions } from './pt/regions.js';
import { roConfig } from './ro/config.js';
import { getRomanianHolidaysForYear } from './ro/holidays.js';
import { skConfig } from './sk/config.js';
import { getSlovakHolidaysForYear } from './sk/holidays.js';
import { siConfig } from './si/config.js';
import { getSlovenianHolidaysForYear } from './si/holidays.js';
import { seConfig } from './se/config.js';
import { getSwedishHolidaysForYear } from './se/holidays.js';
import { chConfig } from './ch/config.js';
import { getSwissHolidaysForYear, getSwissRegionalHolidays } from './ch/holidays.js';
import { chRegions } from './ch/regions.js';
import { liConfig } from './li/config.js';
import { getLiechtensteinHolidaysForYear } from './li/holidays.js';
import { trConfig } from './tr/config.js';
import { getTurkishHolidaysForYear } from './tr/holidays.js';

const registry = {
  NL: {
    config: nlConfig,
    getHolidays: (year, settings) => {
      const holidays = getDutchHolidays(year, settings);
      validateCountryHolidays(holidays, 'NL');
      return holidays;
    },
    getRegions: () => nlRegions,
    getRegionHolidays: (year, regionCode) => getDutchRegionHolidays(year, regionCode),
    getRegionalHolidays: (year) => {
      const seen = new Set();
      const holidays = [];
      for (const region of nlRegions) {
        for (const holiday of getDutchRegionHolidays(year, region.code)) {
          if (!seen.has(holiday.id)) {
            seen.add(holiday.id);
            holidays.push(holiday);
          }
        }
      }
      return holidays;
    },
  },
  BE: {
    config: beConfig,
    getHolidays: (year) => {
      const holidays = getBelgianHolidays(year);
      validateCountryHolidays(holidays, 'BE');
      return holidays;
    },
    // Belgium's community celebration days are resolved individually via
    // getRegionalHolidays; getRegionHolidays stays empty to avoid duplicates.
    getRegions: () => beRegions,
    getRegionHolidays: () => [],
    getRegionalHolidays: (year) => getBelgianRegionalHolidaysForYear(year),
  },
  DE: {
    config: deConfig,
    getHolidays: (year, settings) => {
      const holidays = getGermanHolidays(year, settings);
      validateCountryHolidays(holidays, 'DE');
      return holidays;
    },
    getRegions: () => deRegions,
    // Germany resolves state-specific holidays in getHolidays based on
    // settings.region, so getRegionHolidays stays empty to avoid duplicates.
    getRegionHolidays: () => [],
    getRegionalHolidays: (year) => getGermanRegionalHolidays(year),
  },
  FR: {
    config: frConfig,
    getHolidays: (year, settings) => {
      const holidays = getFrenchHolidays(year, settings);
      validateCountryHolidays(holidays, 'FR');
      return holidays;
    },
    getRegions: () => frRegions,
    // France resolves the Alsace-Moselle holidays in getHolidays based on
    // settings.region, so getRegionHolidays stays empty to avoid duplicates.
    getRegionHolidays: () => [],
    getRegionalHolidays: (year) => getFrenchRegionalHolidays(year),
  },
  GB: {
    config: gbConfig,
    getHolidays: (year, settings) => {
      const holidays = getBritishHolidaysForYear(year, settings);
      validateCountryHolidays(holidays, 'GB');
      return holidays;
    },
    getRegions: () => gbRegions,
    // The UK resolves nation-specific holidays in getHolidays based on
    // settings.region, so getRegionHolidays stays empty to avoid duplicates.
    getRegionHolidays: () => [],
    getRegionalHolidays: (year) => getBritishRegionalHolidays(year),
  },
  ES: {
    config: esConfig,
    getHolidays: (year, settings) => {
      const holidays = getSpanishHolidaysForYear(year, settings);
      validateCountryHolidays(holidays, 'ES');
      return holidays;
    },
    getRegions: () => esRegions,
    // Spain resolves community-specific holidays in getHolidays based on
    // settings.region, so getRegionHolidays stays empty to avoid duplicates.
    getRegionHolidays: () => [],
    getRegionalHolidays: (year) => getSpanishRegionalHolidaysForYear(year),
  },
  AT: {
    config: atConfig,
    getHolidays: (year) => {
      const holidays = getAustrianHolidaysForYear(year);
      validateCountryHolidays(holidays, 'AT');
      return holidays;
    },
    // Austria's regional state holidays are not statutory public holidays;
    // they are resolved individually via getRegionalHolidays.
    getRegions: () => atRegions,
    getRegionHolidays: () => [],
    getRegionalHolidays: (year) => getAustrianRegionalHolidaysForYear(year),
  },
  BG: {
    config: bgConfig,
    getHolidays: (year) => {
      const holidays = getBulgarianHolidaysForYear(year);
      validateCountryHolidays(holidays, 'BG');
      return holidays;
    },
    // Bulgaria has no regional public holidays in this module.
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  HR: {
    config: hrConfig,
    getHolidays: (year) => {
      const holidays = getCroatianHolidaysForYear(year);
      validateCountryHolidays(holidays, 'HR');
      return holidays;
    },
    // Croatia has no regional public holidays in this module.
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  CY: {
    config: cyConfig,
    getHolidays: (year) => {
      const holidays = getCypriotHolidaysForYear(year);
      validateCountryHolidays(holidays, 'CY');
      return holidays;
    },
    // Cyprus has no regional public holidays in this module.
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  CZ: {
    config: czConfig,
    getHolidays: (year) => {
      const holidays = getCzechHolidaysForYear(year);
      validateCountryHolidays(holidays, 'CZ');
      return holidays;
    },
    // Czechia has no regional public holidays in this module.
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  DK: {
    config: dkConfig,
    getHolidays: (year) => {
      const holidays = getDanishHolidaysForYear(year);
      validateCountryHolidays(holidays, 'DK');
      return holidays;
    },
    // Denmark has no regional public holidays in this module.
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  EE: {
    config: eeConfig,
    getHolidays: (year) => {
      const holidays = getEstonianHolidaysForYear(year);
      validateCountryHolidays(holidays, 'EE');
      return holidays;
    },
    // Estonia has no regional public holidays in this module.
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  FI: {
    config: fiConfig,
    getHolidays: (year) => {
      const holidays = getFinnishHolidaysForYear(year);
      validateCountryHolidays(holidays, 'FI');
      return holidays;
    },
    // Finland has no regional public holidays in this module.
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  GR: {
    config: grConfig,
    getHolidays: (year) => {
      const holidays = getGreekHolidaysForYear(year);
      validateCountryHolidays(holidays, 'GR');
      return holidays;
    },
    // Greece has no regional public holidays in this module.
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  HU: {
    config: huConfig,
    getHolidays: (year) => {
      const holidays = getHungarianHolidaysForYear(year);
      validateCountryHolidays(holidays, 'HU');
      return holidays;
    },
    // Hungary has no regional public holidays in this module.
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  IE: {
    config: ieConfig,
    getHolidays: (year) => {
      const holidays = getIrishHolidaysForYear(year);
      validateCountryHolidays(holidays, 'IE');
      return holidays;
    },
    // Ireland has no regional public holidays in this module.
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  IS: {
    config: isConfig,
    getHolidays: (year) => {
      const holidays = getIcelandicHolidaysForYear(year);
      validateCountryHolidays(holidays, 'IS');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  IT: {
    config: itConfig,
    getHolidays: (year) => {
      const holidays = getItalianHolidaysForYear(year);
      validateCountryHolidays(holidays, 'IT');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  LV: {
    config: lvConfig,
    getHolidays: (year) => {
      const holidays = getLatvianHolidaysForYear(year);
      validateCountryHolidays(holidays, 'LV');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  LT: {
    config: ltConfig,
    getHolidays: (year) => {
      const holidays = getLithuanianHolidaysForYear(year);
      validateCountryHolidays(holidays, 'LT');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  LU: {
    config: luConfig,
    getHolidays: (year) => {
      const holidays = getLuxembourgishHolidaysForYear(year);
      validateCountryHolidays(holidays, 'LU');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  MT: {
    config: mtConfig,
    getHolidays: (year) => {
      const holidays = getMalteseHolidaysForYear(year);
      validateCountryHolidays(holidays, 'MT');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  NO: {
    config: noConfig,
    getHolidays: (year) => {
      const holidays = getNorwegianHolidaysForYear(year);
      validateCountryHolidays(holidays, 'NO');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  PL: {
    config: plConfig,
    getHolidays: (year) => {
      const holidays = getPolishHolidaysForYear(year);
      validateCountryHolidays(holidays, 'PL');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  PT: {
    config: ptConfig,
    getHolidays: (year, settings) => {
      const holidays = getPortugueseHolidaysForYear(year, settings);
      validateCountryHolidays(holidays, 'PT');
      return holidays;
    },
    getRegions: () => ptRegions,
    getRegionHolidays: (year, regionCode) => getPortugueseRegionHolidays(year, regionCode),
    getRegionalHolidays: (year) => getPortugueseRegionalHolidaysForYear(year),
  },
  RO: {
    config: roConfig,
    getHolidays: (year) => {
      const holidays = getRomanianHolidaysForYear(year);
      validateCountryHolidays(holidays, 'RO');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  SK: {
    config: skConfig,
    getHolidays: (year) => {
      const holidays = getSlovakHolidaysForYear(year);
      validateCountryHolidays(holidays, 'SK');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  SI: {
    config: siConfig,
    getHolidays: (year) => {
      const holidays = getSlovenianHolidaysForYear(year);
      validateCountryHolidays(holidays, 'SI');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  SE: {
    config: seConfig,
    getHolidays: (year) => {
      const holidays = getSwedishHolidaysForYear(year);
      validateCountryHolidays(holidays, 'SE');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  CH: {
    config: chConfig,
    getHolidays: (year, settings) => {
      const holidays = getSwissHolidaysForYear(year, settings);
      validateCountryHolidays(holidays, 'CH');
      return holidays;
    },
    getRegions: () => chRegions,
    getRegionHolidays: (year, regionCode) => getSwissRegionalHolidays(year).filter((holiday) => holiday.regions.includes(regionCode)),
    getRegionalHolidays: (year) => getSwissRegionalHolidays(year),
  },
  LI: {
    config: liConfig,
    getHolidays: (year) => {
      const holidays = getLiechtensteinHolidaysForYear(year);
      validateCountryHolidays(holidays, 'LI');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
  TR: {
    config: trConfig,
    getHolidays: (year) => {
      const holidays = getTurkishHolidaysForYear(year);
      validateCountryHolidays(holidays, 'TR');
      return holidays;
    },
    getRegions: () => [],
    getRegionHolidays: () => [],
    getRegionalHolidays: () => [],
  },
};

validateCountryConfig(nlConfig);
validateCountryConfig(beConfig);
validateCountryConfig(deConfig);
validateCountryConfig(frConfig);
validateCountryConfig(gbConfig);
validateCountryConfig(esConfig);
validateCountryConfig(atConfig);
validateCountryConfig(bgConfig);
validateCountryConfig(hrConfig);
validateCountryConfig(cyConfig);
validateCountryConfig(czConfig);
validateCountryConfig(dkConfig);
validateCountryConfig(eeConfig);
validateCountryConfig(fiConfig);
validateCountryConfig(grConfig);
validateCountryConfig(huConfig);
validateCountryConfig(ieConfig);
validateCountryConfig(isConfig);
validateCountryConfig(itConfig);
validateCountryConfig(lvConfig);
validateCountryConfig(ltConfig);
validateCountryConfig(luConfig);
validateCountryConfig(mtConfig);
validateCountryConfig(noConfig);
validateCountryConfig(plConfig);
validateCountryConfig(ptConfig);
validateCountryConfig(roConfig);
validateCountryConfig(skConfig);
validateCountryConfig(siConfig);
validateCountryConfig(seConfig);
validateCountryConfig(chConfig);
validateCountryConfig(liConfig);
validateCountryConfig(trConfig);

/**
 * @param {string} countryCode
 * @returns {boolean} whether the country module is implemented and supported
 */
export function isCountrySupported(countryCode) {
  return Object.prototype.hasOwnProperty.call(registry, countryCode);
}

/**
 * @returns {{countryCode: string, nameKey: string}[]} supported countries
 */
export function listSupportedCountries() {
  return Object.values(registry).map((entry) => ({
    countryCode: entry.config.countryCode,
    nameKey: entry.config.nameKey,
  }));
}

/**
 * @param {string} countryCode
 * @returns {import('./country-interface.js').CountryConfig}
 * @throws {Error} when the country is not supported
 */
export function getCountryConfig(countryCode) {
  const entry = registry[countryCode];
  if (!entry) {
    throw new Error(`Unsupported country: ${countryCode}. Supported: ${Object.keys(registry).join(', ')}`);
  }
  return entry.config;
}

/**
 * Normalized holidays for a country and year.
 * @param {string} countryCode
 * @param {number} year
 * @param {Object} [settings] country-specific settings (e.g. liberationDayPolicy)
 * @returns {import('./shared/holiday-schema.js').Holiday[]}
 */
export function getHolidaysForYear(countryCode, year, settings = {}) {
  const entry = registry[countryCode];
  if (!entry) {
    throw new Error(`Unsupported country: ${countryCode}`);
  }
  return entry.getHolidays(year, settings);
}

/**
 * @param {string} countryCode
 * @returns {Array<{code: string, nameKey: string}>}
 */
export function getRegionsForCountry(countryCode) {
  const entry = registry[countryCode];
  if (!entry) {
    throw new Error(`Unsupported country: ${countryCode}`);
  }
  return entry.getRegions();
}

/**
 * Regional holidays for a country, region and year.
 * @param {string} countryCode
 * @param {string} regionCode
 * @param {number} year
 * @returns {import('./shared/holiday-schema.js').Holiday[]}
 */
export function getRegionHolidaysForYear(countryCode, regionCode, year) {
  const entry = registry[countryCode];
  if (!entry) {
    throw new Error(`Unsupported country: ${countryCode}`);
  }
  if (!regionCode) {
    return [];
  }
  return entry.getRegionHolidays(year, regionCode);
}

/**
 * All regional holidays for a country and year, across every region. The
 * settings UI uses this list to let users enable individual regional days
 * (for example a province or autonomous-community day) without selecting a
 * region first.
 * @param {string} countryCode
 * @param {number} year
 * @returns {import('./shared/holiday-schema.js').Holiday[]}
 * @throws {Error} when the country is not supported
 */
export function getRegionalHolidaysForYear(countryCode, year) {
  const entry = registry[countryCode];
  if (!entry) {
    throw new Error(`Unsupported country: ${countryCode}`);
  }
  const holidays = entry.getRegionalHolidays(year);
  validateCountryHolidays(holidays, countryCode);
  return holidays;
}
