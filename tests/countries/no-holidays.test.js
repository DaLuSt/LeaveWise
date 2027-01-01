import { describe, it, expect } from 'vitest';
import { getNorwegianHolidaysForYear } from '../../src/countries/no/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Norway holidays (NO)', () => {
  it('returns 12 official holidays, all valid against the shared schema', () => {
    const holidays = getNorwegianHolidaysForYear(2026);
    expect(holidays).toHaveLength(12);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('NO');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('calculates the movable Christian holidays from Western Easter 2026', () => {
    const holidays = getNorwegianHolidaysForYear(2026);
    expect(byId(holidays, 'no-skjaertorsdag').date).toBe('2026-04-02');
    expect(byId(holidays, 'no-goede-vrijdag').date).toBe('2026-04-03');
    expect(byId(holidays, 'no-eerste-paasdag').date).toBe('2026-04-05');
    expect(byId(holidays, 'no-tweede-paasdag').date).toBe('2026-04-06');
    expect(byId(holidays, 'no-hemelvaartsdag').date).toBe('2026-05-14');
    expect(byId(holidays, 'no-eerste-pinksterdag').date).toBe('2026-05-24');
    expect(byId(holidays, 'no-tweede-pinksterdag').date).toBe('2026-05-25');
  });

  it('uses fixed national days and excludes the de facto eves', () => {
    const holidays = getNorwegianHolidaysForYear(2026);
    expect(byId(holidays, 'no-arbeid').date).toBe('2026-05-01');
    expect(byId(holidays, 'no-grondwet').date).toBe('2026-05-17');
    expect(byId(holidays, 'no-eerste-kerstdag').date).toBe('2026-12-25');
    expect(byId(holidays, 'no-tweede-kerstdag').date).toBe('2026-12-26');
    expect(holidays.some((holiday) => holiday.date === '2026-12-24')).toBe(false);
    expect(holidays.some((holiday) => holiday.date === '2026-12-31')).toBe(false);
  });

  it('returns the NO configuration and is registered', () => {
    const config = getCountryConfig('NO');
    expect(config.currency).toBe('NOK');
    expect(config.defaultLocale).toBe('nb-NO');
    expect(isCountrySupported('NO')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('NO');
    expect(getHolidaysForYear('NO', 2026)).toHaveLength(12);
  });
});
