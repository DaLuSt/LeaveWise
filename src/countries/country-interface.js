/**
 * Country module interface.
 *
 * A country module exposes:
 * - config: static country configuration (code, locale, currency, week settings).
 * - getHolidays(year, settings): normalized Holiday[] for a calendar year.
 * - getRegions(): selectable regions (may be empty).
 * - getRegionHolidays(year, regionCode, settings): regional holidays.
 *
 * The shared optimization engine only consumes the normalized holiday data;
 * it never contains country-specific rules.
 *
 * @typedef {Object} CountryConfig
 * @property {string} countryCode ISO 3166-1 alpha-2 code.
 * @property {string} nameKey Translation key for the country name.
 * @property {string} defaultLocale e.g. 'nl-NL'.
 * @property {string} currency ISO 4217 currency code.
 * @property {number} firstDayOfWeek ISO weekday (1 = Monday).
 * @property {number[]} defaultWorkingDays ISO weekdays (1 = Monday ... 7 = Sunday).
 * @property {string} holidaysSource Reference URL for holiday rules.
 */

import { validateHoliday } from './shared/holiday-schema.js';

/**
 * Validate a country configuration object.
 * @param {CountryConfig} config
 * @returns {true}
 * @throws {Error}
 */
export function validateCountryConfig(config) {
  if (!config || typeof config !== 'object') {
    throw new Error('Country config must be an object');
  }
  if (typeof config.countryCode !== 'string' || !/^[A-Z]{2}$/.test(config.countryCode)) {
    throw new Error('Country config needs an ISO alpha-2 countryCode');
  }
  if (typeof config.nameKey !== 'string') {
    throw new Error('Country config needs a nameKey');
  }
  if (typeof config.defaultLocale !== 'string' || !config.defaultLocale.includes('-')) {
    throw new Error(`Country "${config.countryCode}" needs a valid defaultLocale`);
  }
  if (typeof config.currency !== 'string' || config.currency.length !== 3) {
    throw new Error(`Country "${config.countryCode}" needs an ISO currency`);
  }
  if (!Number.isInteger(config.firstDayOfWeek) || config.firstDayOfWeek < 1 || config.firstDayOfWeek > 7) {
    throw new Error(`Country "${config.countryCode}" has an invalid firstDayOfWeek`);
  }
  if (!Array.isArray(config.defaultWorkingDays) || config.defaultWorkingDays.length === 0) {
    throw new Error(`Country "${config.countryCode}" needs defaultWorkingDays`);
  }
  for (const day of config.defaultWorkingDays) {
    if (!Number.isInteger(day) || day < 1 || day > 7) {
      throw new Error(`Country "${config.countryCode}" has an invalid working day: ${day}`);
    }
  }
  return true;
}

/**
 * Validate a list of holidays produced by a country module.
 * @param {import('./shared/holiday-schema.js').Holiday[]} holidays
 * @param {string} countryCode
 * @returns {true}
 */
export function validateCountryHolidays(holidays, countryCode) {
  if (!Array.isArray(holidays)) {
    throw new Error(`Country "${countryCode}" must return an array of holidays`);
  }
  const ids = new Set();
  for (const holiday of holidays) {
    validateHoliday(holiday);
    if (holiday.countryCode !== countryCode) {
      throw new Error(`Holiday "${holiday.id}" has countryCode ${holiday.countryCode}, expected ${countryCode}`);
    }
    if (ids.has(holiday.id)) {
      throw new Error(`Duplicate holiday id "${holiday.id}" in country "${countryCode}"`);
    }
    ids.add(holiday.id);
  }
  return true;
}
