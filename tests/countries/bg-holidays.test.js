import { describe, it, expect } from 'vitest';
import { getBulgarianHolidaysForYear } from '../../src/countries/bg/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getRegionsForCountry,
  getHolidaysForYear,
} from '../../src/countries/registry.js';
import { resolveHolidaysForYear } from '../../src/engine/holiday-engine.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Bulgarian national holidays 2025', () => {
  const holidays = getBulgarianHolidaysForYear(2025);

  it('contains 12 national holidays with a valid schema, sorted by date', () => {
    expect(holidays).toHaveLength(12);
    expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(12);
    for (const holiday of holidays) {
      expect(validateHoliday(holiday)).toBe(true);
      expect(holiday.countryCode).toBe('BG');
      expect(holiday.official).toBe(true);
      expect(holiday.regions).toEqual(['*']);
    }
    const dates = holidays.map((holiday) => holiday.date);
    expect(dates).toEqual([...dates].sort());
  });

  it('computes fixed and movable dates', () => {
    expect(byId(holidays, 'bg-nieuwjaarsdag').date).toBe('2025-01-01');
    expect(byId(holidays, 'bg-bevrijdingsdag').date).toBe('2025-03-03');
    expect(byId(holidays, 'bg-goede-vrijdag').date).toBe('2025-04-18'); // orthodox = western in 2025
    expect(byId(holidays, 'bg-paasmaandag').date).toBe('2025-04-21');
    expect(byId(holidays, 'bg-arbeid').date).toBe('2025-05-01');
    expect(byId(holidays, 'bg-sint-joris').date).toBe('2025-05-06');
    expect(byId(holidays, 'bg-cyrillus').date).toBe('2025-05-24');
    expect(byId(holidays, 'bg-vereniging').date).toBe('2025-09-06');
    expect(byId(holidays, 'bg-onafhankelijkheid').date).toBe('2025-09-22');
    expect(byId(holidays, 'bg-kerstavond').date).toBe('2025-12-24');
    expect(byId(holidays, 'bg-eerste-kerstdag').date).toBe('2025-12-25');
    expect(byId(holidays, 'bg-tweede-kerstdag').date).toBe('2025-12-26');
  });
});

describe('orthodox movable dates in other years', () => {
  it('uses orthodox Easter in 2024, not the western Easter', () => {
    const holidays = getBulgarianHolidaysForYear(2024);
    expect(byId(holidays, 'bg-goede-vrijdag').date).toBe('2024-05-03');
    expect(byId(holidays, 'bg-paasmaandag').date).toBe('2024-05-06');
  });

  it('uses orthodox Easter in 2026', () => {
    const holidays = getBulgarianHolidaysForYear(2026);
    expect(byId(holidays, 'bg-goede-vrijdag').date).toBe('2026-04-10');
    expect(byId(holidays, 'bg-paasmaandag').date).toBe('2026-04-13');
  });
});

describe('Bulgaria in the country registry', () => {
  it('is supported next to NL, BE, DE, FR, GB, ES and AT', () => {
    expect(isCountrySupported('BG')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual(['NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR']);
    expect(() => getHolidaysForYear('XX', 2025)).toThrow(/Unsupported country/);
  });

  it('returns the BG configuration and no regions', () => {
    const config = getCountryConfig('BG');
    expect(config.currency).toBe('EUR'); // euro since 1 January 2026
    expect(config.defaultLocale).toBe('bg-BG');
    expect(config.holidaysSource).toBe('https://www.gov.bg/en/About-Bulgaria/BULGARIAN-PUBLIC-HOLIDAYS');
    expect(getRegionsForCountry('BG')).toEqual([]);
  });

  it('applies overrides through the holiday engine', () => {
    const holidays = resolveHolidaysForYear('BG', 2025, {
      holidayOverrides: { 'bg-sint-joris': { nonWorking: false } },
    });
    expect(byId(holidays, 'bg-sint-joris').isNonWorking).toBe(false);
    expect(byId(holidays, 'bg-nieuwjaarsdag').isNonWorking).toBe(true);
  });

  it('produces the same dates regardless of interface language', () => {
    const reference = getHolidaysForYear('BG', 2025, { language: 'nl' });
    for (const language of ['en', 'fr', 'de', 'es']) {
      const localized = getHolidaysForYear('BG', 2025, { language });
      expect(localized.map((holiday) => holiday.date), language).toEqual(reference.map((holiday) => holiday.date));
    }
  });
});
