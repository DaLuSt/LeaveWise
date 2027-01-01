import { describe, it, expect } from 'vitest';
import { getGermanHolidays, getBussUndBettag } from '../../src/countries/de/holidays.js';
import { deRegions } from '../../src/countries/de/regions.js';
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

describe('German nationwide holidays 2025', () => {
  const holidays = getGermanHolidays(2025);

  it('contains 9 holidays that are statutory in all states', () => {
    expect(holidays).toHaveLength(9);
    for (const holiday of holidays) {
      expect(validateHoliday(holiday)).toBe(true);
      expect(holiday.countryCode).toBe('DE');
      expect(holiday.official).toBe(true);
      expect(holiday.regions).toEqual(['*']);
    }
    expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(9);
  });

  it('computes fixed and movable dates', () => {
    expect(byId(holidays, 'de-neujahr').date).toBe('2025-01-01');
    expect(byId(holidays, 'de-karfreitag').date).toBe('2025-04-18'); // Good Friday IS a holiday in Germany
    expect(byId(holidays, 'de-ostermontag').date).toBe('2025-04-21');
    expect(byId(holidays, 'de-arbeid').date).toBe('2025-05-01');
    expect(byId(holidays, 'de-hemelvaartsdag').date).toBe('2025-05-29');
    expect(byId(holidays, 'de-pinkstermaandag').date).toBe('2025-06-09');
    expect(byId(holidays, 'de-eenheid').date).toBe('2025-10-03');
    expect(byId(holidays, 'de-eerste-kerst').date).toBe('2025-12-25');
    expect(byId(holidays, 'de-tweede-kerst').date).toBe('2025-12-26');
  });

  it('adds no state holidays without a selected region', () => {
    expect(byId(holidays, 'de-driekoningen')).toBeUndefined();
    expect(byId(holidays, 'de-reformatiedag')).toBeUndefined();
  });
});

describe('German state-specific holidays', () => {
  it('adds Bavarian holidays when BY is selected', () => {
    const holidays = getGermanHolidays(2025, { region: 'BY' });
    expect(holidays).toHaveLength(13); // 9 nationwide + 4 state
    expect(byId(holidays, 'de-driekoningen').date).toBe('2025-01-06');
    expect(byId(holidays, 'de-fronleichnam').date).toBe('2025-06-19');
    expect(byId(holidays, 'de-maria-hemelvaart').date).toBe('2025-08-15');
    expect(byId(holidays, 'de-allerheiligen').date).toBe('2025-11-01');
    expect(byId(holidays, 'de-reformatiedag')).toBeUndefined();
  });

  it('adds Saxon holidays including Buß- und Bettag', () => {
    const holidays = getGermanHolidays(2025, { region: 'SN' });
    expect(holidays).toHaveLength(12); // 9 nationwide + 3 state
    expect(byId(holidays, 'de-fronleichnam').date).toBe('2025-06-19');
    expect(byId(holidays, 'de-reformatiedag').date).toBe('2025-10-31');
    expect(byId(holidays, 'de-buss-und-bettag').date).toBe('2025-11-19');
    expect(byId(holidays, 'de-driekoningen')).toBeUndefined();
  });

  it('computes Buß- und Bettag as the Wednesday on or before 22 November', () => {
    expect(getBussUndBettag(2023)).toBe('2023-11-22');
    expect(getBussUndBettag(2024)).toBe('2024-11-20');
    expect(getBussUndBettag(2025)).toBe('2025-11-19');
    expect(getBussUndBettag(2026)).toBe('2026-11-18');
  });

  it('ignores unknown regions', () => {
    expect(getGermanHolidays(2025, { region: 'XX' })).toHaveLength(9);
  });
});

describe('German one-off holidays', () => {
  it('includes the Berlin Liberation Day only in Berlin and only in one-off years', () => {
    const berlin2025 = getGermanHolidays(2025, { region: 'BE' });
    expect(byId(berlin2025, 'de-bevrijdingsdag-berlin').date).toBe('2025-05-08');

    const berlin2026 = getGermanHolidays(2026, { region: 'BE' });
    expect(byId(berlin2026, 'de-bevrijdingsdag-berlin')).toBeUndefined();

    const bavaria2025 = getGermanHolidays(2025, { region: 'BY' });
    expect(byId(bavaria2025, 'de-bevrijdingsdag-berlin')).toBeUndefined();
  });
});

describe('Germany in the country registry', () => {
  it('is supported next to NL and BE', () => {
    expect(isCountrySupported('DE')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual(['NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR']);
    expect(() => getHolidaysForYear('XX', 2025)).toThrow(/Unsupported country/);
  });

  it('returns the DE configuration and 16 regions', () => {
    const config = getCountryConfig('DE');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('de-DE');
    expect(config.firstDayOfWeek).toBe(1);
    expect(deRegions).toHaveLength(16);
    expect(getRegionsForCountry('DE')).toHaveLength(16);
  });

  it('applies region and overrides through the holiday engine', () => {
    const holidays = resolveHolidaysForYear('DE', 2025, {
      region: 'BY',
      holidayOverrides: { 'de-driekoningen': { nonWorking: false } },
    });
    expect(byId(holidays, 'de-driekoningen').isNonWorking).toBe(false);
    expect(byId(holidays, 'de-allerheiligen').isNonWorking).toBe(true);
  });

  it('produces the same dates regardless of interface language', () => {
    const dutch = getHolidaysForYear('DE', 2025, { language: 'nl', region: 'BY' });
    const english = getHolidaysForYear('DE', 2025, { language: 'en', region: 'BY' });
    expect(english.map((holiday) => holiday.date)).toEqual(dutch.map((holiday) => holiday.date));
  });
});
