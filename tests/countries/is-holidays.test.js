import { describe, it, expect } from 'vitest';
import { getIcelandicHolidaysForYear } from '../../src/countries/is/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Iceland holidays (IS)', () => {
  it('returns 16 official dates with the two partial days not treated as full days off', () => {
    const holidays = getIcelandicHolidaysForYear(2026);
    expect(holidays).toHaveLength(16);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('IS');
    }
    expect(byId(holidays, 'is-kerstavond')).toMatchObject({ official: true, isNonWorking: false });
    expect(byId(holidays, 'is-oudjaarsdag')).toMatchObject({ official: true, isNonWorking: false });
  });

  it('calculates the movable holidays from Western Easter 2026', () => {
    const holidays = getIcelandicHolidaysForYear(2026);
    expect(byId(holidays, 'is-skirtorsdag').date).toBe('2026-04-02');
    expect(byId(holidays, 'is-goede-vrijdag').date).toBe('2026-04-03');
    expect(byId(holidays, 'is-eerste-paasdag').date).toBe('2026-04-05');
    expect(byId(holidays, 'is-tweede-paasdag').date).toBe('2026-04-06');
    expect(byId(holidays, 'is-hemelvaartsdag').date).toBe('2026-05-14');
    expect(byId(holidays, 'is-eerste-pinksterdag').date).toBe('2026-05-24');
    expect(byId(holidays, 'is-tweede-pinksterdag').date).toBe('2026-05-25');
    expect(byId(holidays, 'is-verslunarmanna').date).toBe('2026-08-03');
  });

  it('uses the Thursday between 19 and 25 April for the first day of summer', () => {
    expect(byId(getIcelandicHolidaysForYear(2024), 'is-eerste-zomerdag').date).toBe('2024-04-25');
    expect(byId(getIcelandicHolidaysForYear(2025), 'is-eerste-zomerdag').date).toBe('2025-04-24');
    expect(byId(getIcelandicHolidaysForYear(2026), 'is-eerste-zomerdag').date).toBe('2026-04-23');
    expect(byId(getIcelandicHolidaysForYear(2027), 'is-eerste-zomerdag').date).toBe('2027-04-22');
  });

  it('returns the IS configuration and is registered', () => {
    const config = getCountryConfig('IS');
    expect(config.currency).toBe('ISK');
    expect(config.defaultLocale).toBe('is-IS');
    expect(isCountrySupported('IS')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('IS');
    expect(getHolidaysForYear('IS', 2026)).toHaveLength(16);
  });
});
