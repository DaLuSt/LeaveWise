import { describe, it, expect } from 'vitest';
import { getRomanianHolidaysForYear } from '../../src/countries/ro/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getRegionsForCountry,
  getHolidaysForYear,
  getRegionalHolidaysForYear,
} from '../../src/countries/registry.js';
import { resolveHolidaysForYear } from '../../src/engine/holiday-engine.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Romanian national holidays (RO)', () => {
  it('returns 17 official holidays for 2024–2026 with a valid schema', () => {
    for (const year of [2024, 2025, 2026]) {
      const holidays = getRomanianHolidaysForYear(year);
      expect(holidays).toHaveLength(17);
      expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(17);
      for (const holiday of holidays) {
        expect(validateHoliday(holiday)).toBe(true);
        expect(holiday.countryCode).toBe('RO');
        expect(holiday.official).toBe(true);
        expect(holiday.regions).toEqual(['*']);
        expect(holiday.isNonWorking).toBe(true);
      }
      const dates = holidays.map((holiday) => holiday.date);
      expect(dates).toEqual([...dates].sort());
    }
  });

  it('includes Epiphany and Saint John the Baptist from 2023', () => {
    expect(getRomanianHolidaysForYear(2022)).toHaveLength(15);
    expect(byId(getRomanianHolidaysForYear(2022), 'ro-boboteaza')).toBeUndefined();
    const holidays = getRomanianHolidaysForYear(2024);
    expect(byId(holidays, 'ro-boboteaza').date).toBe('2024-01-06');
    expect(byId(holidays, 'ro-sint-johannes-de-doper').date).toBe('2024-01-07');
    expect(byId(holidays, 'ro-boboteaza').source).toContain('265498');
  });

  it('uses Orthodox Easter, Good Friday and Easter Monday', () => {
    const holidays2024 = getRomanianHolidaysForYear(2024);
    expect(byId(holidays2024, 'ro-goede-vrijdag').date).toBe('2024-05-03');
    expect(byId(holidays2024, 'ro-eerste-paasdag').date).toBe('2024-05-05');
    expect(byId(holidays2024, 'ro-tweede-paasdag').date).toBe('2024-05-06');

    const holidays2025 = getRomanianHolidaysForYear(2025);
    expect(byId(holidays2025, 'ro-goede-vrijdag').date).toBe('2025-04-18');
    expect(byId(holidays2025, 'ro-eerste-paasdag').date).toBe('2025-04-20');
    expect(byId(holidays2025, 'ro-tweede-paasdag').date).toBe('2025-04-21');

    const holidays2026 = getRomanianHolidaysForYear(2026);
    expect(byId(holidays2026, 'ro-goede-vrijdag').date).toBe('2026-04-10');
    expect(byId(holidays2026, 'ro-eerste-paasdag').date).toBe('2026-04-12');
    expect(byId(holidays2026, 'ro-tweede-paasdag').date).toBe('2026-04-13');
  });

  it('calculates Orthodox Pentecost Sunday and Monday', () => {
    const holidays2024 = getRomanianHolidaysForYear(2024);
    expect(byId(holidays2024, 'ro-eerste-pinksterdag').date).toBe('2024-06-23');
    expect(byId(holidays2024, 'ro-tweede-pinksterdag').date).toBe('2024-06-24');
    const holidays2026 = getRomanianHolidaysForYear(2026);
    expect(byId(holidays2026, 'ro-eerste-pinksterdag').date).toBe('2026-05-31');
    expect(byId(holidays2026, 'ro-tweede-pinksterdag').date).toBe('2026-06-01');
  });

  it('keeps both legal holidays when Children’s Day and Pentecost Monday coincide', () => {
    const holidays = getRomanianHolidaysForYear(2026);
    expect(byId(holidays, 'ro-kinderdag').date).toBe('2026-06-01');
    expect(byId(holidays, 'ro-tweede-pinksterdag').date).toBe('2026-06-01');
    expect(holidays).toHaveLength(17);
    expect(new Set(holidays.map((holiday) => holiday.date)).size).toBe(16);
  });

  it('uses the fixed national dates', () => {
    const holidays = getRomanianHolidaysForYear(2026);
    expect(byId(holidays, 'ro-nieuwjaarsdag').date).toBe('2026-01-01');
    expect(byId(holidays, 'ro-tweede-januari').date).toBe('2026-01-02');
    expect(byId(holidays, 'ro-unie').date).toBe('2026-01-24');
    expect(byId(holidays, 'ro-arbeid').date).toBe('2026-05-01');
    expect(byId(holidays, 'ro-olv-hemelvaart').date).toBe('2026-08-15');
    expect(byId(holidays, 'ro-sint-andreas').date).toBe('2026-11-30');
    expect(byId(holidays, 'ro-nationale-dag').date).toBe('2026-12-01');
    expect(byId(holidays, 'ro-eerste-kerstdag').date).toBe('2026-12-25');
    expect(byId(holidays, 'ro-tweede-kerstdag').date).toBe('2026-12-26');
  });
});

describe('Romania in the country registry', () => {
  it('is supported with RON and no regional holiday list', () => {
    expect(isCountrySupported('RO')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual([
      'NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR',
    ]);
    const config = getCountryConfig('RO');
    expect(config.currency).toBe('RON');
    expect(config.defaultLocale).toBe('ro-RO');
    expect(config.firstDayOfWeek).toBe(1);
    expect(getRegionsForCountry('RO')).toEqual([]);
    expect(getRegionalHolidaysForYear('RO', 2026)).toEqual([]);
    expect(getHolidaysForYear('RO', 2026)).toHaveLength(17);
  });

  it('applies overrides without changing the other holidays', () => {
    const holidays = resolveHolidaysForYear('RO', 2026, {
      holidayOverrides: { 'ro-kinderdag': { nonWorking: false } },
    });
    expect(byId(holidays, 'ro-kinderdag').isNonWorking).toBe(false);
    expect(byId(holidays, 'ro-nieuwjaarsdag').isNonWorking).toBe(true);
  });

  it('produces the same dates regardless of interface language', () => {
    const reference = getHolidaysForYear('RO', 2026, { language: 'nl' });
    for (const language of ['en', 'fr', 'de', 'es']) {
      const localized = getHolidaysForYear('RO', 2026, { language });
      expect(localized.map((holiday) => holiday.date), language).toEqual(reference.map((holiday) => holiday.date));
    }
  });
});
