import { describe, it, expect } from 'vitest';
import { getFinnishHolidaysForYear } from '../../src/countries/fi/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Finland holidays (FI)', () => {
  it('returns 13 official public holidays, all valid against the shared schema', () => {
    const holidays = getFinnishHolidaysForYear(2026);
    expect(holidays).toHaveLength(13);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('FI');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('calculates movable Christian holidays from the Western Easter 2026', () => {
    const holidays = getFinnishHolidaysForYear(2026);
    // Western Easter 2026: 5 April.
    expect(byId(holidays, 'fi-goede-vrijdag').date).toBe('2026-04-03');
    expect(byId(holidays, 'fi-eerste-paasdag').date).toBe('2026-04-05');
    expect(byId(holidays, 'fi-tweede-paasdag').date).toBe('2026-04-06');
    expect(byId(holidays, 'fi-hemelvaartsdag').date).toBe('2026-05-14');
    expect(byId(holidays, 'fi-eerste-pinksterdag').date).toBe('2026-05-24');
  });

  it('places Midsummer Day and All Saints Day on the correct Saturdays', () => {
    const holidays2026 = getFinnishHolidaysForYear(2026);
    // 20 June 2026 is a Saturday; 31 October 2026 is a Saturday.
    expect(byId(holidays2026, 'fi-midsommar').date).toBe('2026-06-20');
    expect(byId(holidays2026, 'fi-allerheiligen').date).toBe('2026-10-31');

    const holidays2027 = getFinnishHolidaysForYear(2027);
    // 20 June 2027 is a Sunday, so Midsummer Day moves to Saturday 26 June;
    // 31 October 2027 is a Sunday, so All Saints Day moves to Saturday 6 November.
    expect(byId(holidays2027, 'fi-midsommar').date).toBe('2027-06-26');
    expect(byId(holidays2027, 'fi-allerheiligen').date).toBe('2027-11-06');
  });

  it('uses the fixed days and does not list the de facto eves', () => {
    const holidays = getFinnishHolidaysForYear(2026);
    expect(byId(holidays, 'fi-nieuwjaarsdag').date).toBe('2026-01-01');
    expect(byId(holidays, 'fi-driekoningen').date).toBe('2026-01-06');
    expect(byId(holidays, 'fi-arbeid').date).toBe('2026-05-01');
    expect(byId(holidays, 'fi-onafhankelijkheid').date).toBe('2026-12-06');
    expect(byId(holidays, 'fi-eerste-kerstdag').date).toBe('2026-12-25');
    expect(byId(holidays, 'fi-tweede-kerstdag').date).toBe('2026-12-26');
    // Midsummer Eve and Christmas Eve are de facto, not official holidays.
    expect(holidays.some((holiday) => holiday.date === '2026-06-19')).toBe(false);
    expect(holidays.some((holiday) => holiday.date === '2026-12-24')).toBe(false);
  });

  it('returns the FI configuration and is registered', () => {
    const config = getCountryConfig('FI');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('fi-FI');
    expect(isCountrySupported('FI')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('FI');
    expect(getHolidaysForYear('FI', 2026)).toHaveLength(13);
  });
});
