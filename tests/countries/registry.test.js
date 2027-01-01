import { describe, it, expect } from 'vitest';
import {
  getCountryConfig,
  getHolidaysForYear,
  isCountrySupported,
  listSupportedCountries,
} from '../../src/countries/registry.js';

const EXPECTED_COUNTRIES = [
  'NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR',
  'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE',
  'CH', 'LI', 'TR',
];

describe('country registry', () => {
  it('lists exactly the implemented countries and supports each of them', () => {
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual(EXPECTED_COUNTRIES);
    for (const countryCode of EXPECTED_COUNTRIES) {
      expect(isCountrySupported(countryCode), countryCode).toBe(true);
    }
  });

  it('rejects unsupported countries consistently', () => {
    expect(isCountrySupported('XX')).toBe(false);
    expect(() => getCountryConfig('XX')).toThrow(/Unsupported country/);
    expect(() => getHolidaysForYear('XX', 2025)).toThrow(/Unsupported country/);
  });
});
