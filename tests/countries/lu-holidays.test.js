import { describe, it, expect } from 'vitest';
import { getLuxembourgishHolidaysForYear } from '../../src/countries/lu/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Luxembourg holidays (LU)', () => {
  it('returns 11 statutory holidays from 2019, all valid against the shared schema', () => {
    const holidays = getLuxembourgishHolidaysForYear(2026);
    expect(holidays).toHaveLength(11);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('LU');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('calculates the movable holidays and Europe Day', () => {
    const holidays = getLuxembourgishHolidaysForYear(2026);
    expect(byId(holidays, 'lu-paasmaandag').date).toBe('2026-04-06');
    expect(byId(holidays, 'lu-europadag').date).toBe('2026-05-09');
    expect(byId(holidays, 'lu-hemelvaartsdag').date).toBe('2026-05-14');
    expect(byId(holidays, 'lu-pinkstermaandag').date).toBe('2026-05-25');
    expect(byId(holidays, 'lu-nationale-dag').date).toBe('2026-06-23');
    expect(holidays.some((holiday) => holiday.date === '2026-04-03')).toBe(false);
    expect(holidays.some((holiday) => holiday.date === '2026-05-26')).toBe(false);
  });

  it('adds Europe Day only from 2019', () => {
    expect(getLuxembourgishHolidaysForYear(2018)).toHaveLength(10);
    expect(byId(getLuxembourgishHolidaysForYear(2018), 'lu-europadag')).toBeUndefined();
    expect(getLuxembourgishHolidaysForYear(2019)).toHaveLength(11);
    expect(byId(getLuxembourgishHolidaysForYear(2019), 'lu-europadag').date).toBe('2019-05-09');
  });

  it('returns the LU configuration and is registered', () => {
    const config = getCountryConfig('LU');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('lb-LU');
    expect(isCountrySupported('LU')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('LU');
    expect(getHolidaysForYear('LU', 2026)).toHaveLength(11);
  });
});
