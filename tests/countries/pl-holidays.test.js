import { describe, it, expect } from 'vitest';
import { getPolishHolidaysForYear } from '../../src/countries/pl/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Poland holidays (PL)', () => {
  it('returns 14 official holidays from 2025, all valid against the shared schema', () => {
    const holidays = getPolishHolidaysForYear(2026);
    expect(holidays).toHaveLength(14);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('PL');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('calculates Easter, Pentecost and Corpus Christi', () => {
    const holidays = getPolishHolidaysForYear(2026);
    expect(byId(holidays, 'pl-eerste-paasdag').date).toBe('2026-04-05');
    expect(byId(holidays, 'pl-tweede-paasdag').date).toBe('2026-04-06');
    expect(byId(holidays, 'pl-pinksteren').date).toBe('2026-05-24');
    expect(byId(holidays, 'pl-boze-cialo').date).toBe('2026-06-04');
    expect(holidays.some((holiday) => holiday.date === '2026-04-03')).toBe(false);
  });

  it('uses the fixed national days and adds Christmas Eve from 2025', () => {
    const holidays = getPolishHolidaysForYear(2026);
    expect(byId(holidays, 'pl-3-mei').date).toBe('2026-05-03');
    expect(byId(holidays, 'pl-onafhankelijkheid').date).toBe('2026-11-11');
    expect(byId(holidays, 'pl-kerstavond').date).toBe('2026-12-24');
    expect(getPolishHolidaysForYear(2024)).toHaveLength(13);
    expect(byId(getPolishHolidaysForYear(2024), 'pl-kerstavond')).toBeUndefined();
    expect(getPolishHolidaysForYear(2025)).toHaveLength(14);
  });

  it('returns the PL configuration and is registered', () => {
    const config = getCountryConfig('PL');
    expect(config.currency).toBe('PLN');
    expect(config.defaultLocale).toBe('pl-PL');
    expect(isCountrySupported('PL')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('PL');
    expect(getHolidaysForYear('PL', 2026)).toHaveLength(14);
  });
});
