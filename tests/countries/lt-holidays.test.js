import { describe, it, expect } from 'vitest';
import { getLithuanianHolidaysForYear } from '../../src/countries/lt/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Lithuania holidays (LT)', () => {
  it('returns 16 official holidays from 2020, all valid against the shared schema', () => {
    const holidays = getLithuanianHolidaysForYear(2026);
    expect(holidays).toHaveLength(16);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('LT');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('calculates Easter, Mother’s Day and Father’s Day', () => {
    const holidays = getLithuanianHolidaysForYear(2026);
    expect(byId(holidays, 'lt-eerste-paasdag').date).toBe('2026-04-05');
    expect(byId(holidays, 'lt-tweede-paasdag').date).toBe('2026-04-06');
    expect(byId(holidays, 'lt-moedersdag').date).toBe('2026-05-03');
    expect(byId(holidays, 'lt-vadersdag').date).toBe('2026-06-07');
    expect(byId(holidays, 'lt-jonines').date).toBe('2026-06-24');
    expect(byId(holidays, 'lt-mindaugas').date).toBe('2026-07-06');
    expect(byId(holidays, 'lt-allerzielen').date).toBe('2026-11-02');
    expect(holidays.some((holiday) => holiday.date === '2026-04-03')).toBe(false);
    expect(holidays.some((holiday) => holiday.date === '2026-05-24')).toBe(false);
  });

  it('adds All Souls’ Day only from 2020', () => {
    expect(getLithuanianHolidaysForYear(2019)).toHaveLength(15);
    expect(byId(getLithuanianHolidaysForYear(2019), 'lt-allerzielen')).toBeUndefined();
    expect(getLithuanianHolidaysForYear(2020)).toHaveLength(16);
    expect(byId(getLithuanianHolidaysForYear(2020), 'lt-allerzielen').date).toBe('2020-11-02');
  });

  it('returns the LT configuration and is registered', () => {
    const config = getCountryConfig('LT');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('lt-LT');
    expect(isCountrySupported('LT')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('LT');
    expect(getHolidaysForYear('LT', 2026)).toHaveLength(16);
  });
});
