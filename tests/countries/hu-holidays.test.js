import { describe, it, expect } from 'vitest';
import { getHungarianHolidaysForYear } from '../../src/countries/hu/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Hungary holidays (HU)', () => {
  it('returns 13 annual public holidays, all valid against the shared schema', () => {
    const holidays = getHungarianHolidaysForYear(2026);
    expect(holidays).toHaveLength(13);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('HU');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('calculates movable holidays from the Western Easter 2026', () => {
    const holidays = getHungarianHolidaysForYear(2026);
    // Western Easter 2026: 5 April.
    expect(byId(holidays, 'hu-goede-vrijdag').date).toBe('2026-04-03');
    expect(byId(holidays, 'hu-eerste-paasdag').date).toBe('2026-04-05');
    expect(byId(holidays, 'hu-tweede-paasdag').date).toBe('2026-04-06');
    expect(byId(holidays, 'hu-eerste-pinksterdag').date).toBe('2026-05-24');
    expect(byId(holidays, 'hu-tweede-pinksterdag').date).toBe('2026-05-25');
  });

  it('uses the fixed national days and does not hardcode yearly extras', () => {
    const holidays = getHungarianHolidaysForYear(2026);
    expect(byId(holidays, 'hu-nieuwjaarsdag').date).toBe('2026-01-01');
    expect(byId(holidays, 'hu-15-maart').date).toBe('2026-03-15');
    expect(byId(holidays, 'hu-arbeid').date).toBe('2026-05-01');
    expect(byId(holidays, 'hu-20-augustus').date).toBe('2026-08-20');
    expect(byId(holidays, 'hu-23-oktober').date).toBe('2026-10-23');
    expect(byId(holidays, 'hu-allerheiligen').date).toBe('2026-11-01');
    expect(byId(holidays, 'hu-eerste-kerstdag').date).toBe('2026-12-25');
    expect(byId(holidays, 'hu-tweede-kerstdag').date).toBe('2026-12-26');
    // The extra bridge day declared for 2026 is not hardcoded.
    expect(holidays.some((holiday) => holiday.date === '2026-08-21')).toBe(false);
    // The December 24 change is not hardcoded either.
    expect(holidays.some((holiday) => holiday.date === '2026-12-24')).toBe(false);
  });

  it('returns the HU configuration and is registered', () => {
    const config = getCountryConfig('HU');
    expect(config.currency).toBe('HUF');
    expect(config.defaultLocale).toBe('hu-HU');
    expect(isCountrySupported('HU')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('HU');
    expect(getHolidaysForYear('HU', 2026)).toHaveLength(13);
  });
});
