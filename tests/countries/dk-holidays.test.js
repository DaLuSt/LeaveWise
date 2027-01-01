import { describe, it, expect } from 'vitest';
import { getDanishHolidaysForYear } from '../../src/countries/dk/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Denmark holidays (DK)', () => {
  it('returns 10 statutory public holidays, all valid against the shared schema', () => {
    const holidays = getDanishHolidaysForYear(2026);
    expect(holidays).toHaveLength(10);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('DK');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('calculates movable holidays from the Western Easter 2026', () => {
    const holidays = getDanishHolidaysForYear(2026);
    // Western Easter 2026: 5 April.
    expect(byId(holidays, 'dk-skaertorsdag').date).toBe('2026-04-02');
    expect(byId(holidays, 'dk-langfredag').date).toBe('2026-04-03');
    expect(byId(holidays, 'dk-eerste-paasdag').date).toBe('2026-04-05');
    expect(byId(holidays, 'dk-tweede-paasdag').date).toBe('2026-04-06');
    expect(byId(holidays, 'dk-hemelvaartsdag').date).toBe('2026-05-14');
    expect(byId(holidays, 'dk-eerste-pinksterdag').date).toBe('2026-05-24');
    expect(byId(holidays, 'dk-tweede-pinksterdag').date).toBe('2026-05-25');
  });

  it('uses the fixed Christmas days and does not list Store Bededag', () => {
    const holidays = getDanishHolidaysForYear(2026);
    expect(byId(holidays, 'dk-nieuwjaarsdag').date).toBe('2026-01-01');
    expect(byId(holidays, 'dk-eerste-kerstdag').date).toBe('2026-12-25');
    expect(byId(holidays, 'dk-tweede-kerstdag').date).toBe('2026-12-26');
    // Store Bededag was abolished with effect from 1 January 2024.
    expect(holidays.some((holiday) => holiday.id.includes('bededag'))).toBe(false);
  });

  it('returns the DK configuration and is registered', () => {
    const config = getCountryConfig('DK');
    expect(config.currency).toBe('DKK');
    expect(config.defaultLocale).toBe('da-DK');
    expect(isCountrySupported('DK')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('DK');
    expect(getHolidaysForYear('DK', 2026)).toHaveLength(10);
  });
});
