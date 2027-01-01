import { describe, it, expect } from 'vitest';
import { getItalianHolidaysForYear } from '../../src/countries/it/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Italy holidays (IT)', () => {
  it('returns 12 national holidays from 2026, all valid against the shared schema', () => {
    const holidays = getItalianHolidaysForYear(2026);
    expect(holidays).toHaveLength(12);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('IT');
      expect(holiday.isNonWorking).toBe(true);
    }
    expect(byId(holidays, 'it-san-francesco').date).toBe('2026-10-04');
  });

  it('calculates Easter Monday and the fixed national days', () => {
    const holidays = getItalianHolidaysForYear(2026);
    expect(byId(holidays, 'it-paasmaandag').date).toBe('2026-04-06');
    expect(byId(holidays, 'it-bevrijdingsdag').date).toBe('2026-04-25');
    expect(byId(holidays, 'it-republiekdag').date).toBe('2026-06-02');
    expect(byId(holidays, 'it-ferragosto').date).toBe('2026-08-15');
    expect(byId(holidays, 'it-immaculata').date).toBe('2026-12-08');
    expect(byId(holidays, 'it-tweede-kerstdag').date).toBe('2026-12-26');
    expect(holidays.some((holiday) => holiday.date === '2026-04-03')).toBe(false);
  });

  it('adds Saint Francis of Assisi only from 2026', () => {
    const before = getItalianHolidaysForYear(2025);
    expect(before).toHaveLength(11);
    expect(byId(before, 'it-san-francesco')).toBeUndefined();
    expect(getItalianHolidaysForYear(2027)).toHaveLength(12);
    expect(byId(getItalianHolidaysForYear(2027), 'it-paasmaandag').date).toBe('2027-03-29');
  });

  it('returns the IT configuration and is registered', () => {
    const config = getCountryConfig('IT');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('it-IT');
    expect(isCountrySupported('IT')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('IT');
    expect(getHolidaysForYear('IT', 2026)).toHaveLength(12);
  });
});
