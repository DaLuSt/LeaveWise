import { describe, it, expect } from 'vitest';
import { getBelgianHolidays } from '../../src/countries/be/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getHolidaysForYear,
  getCountryConfig,
  getRegionsForCountry,
  getRegionHolidaysForYear,
} from '../../src/countries/registry.js';
import { resolveHolidaysForYear } from '../../src/engine/holiday-engine.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Belgian holidays 2025', () => {
  const holidays = getBelgianHolidays(2025);

  it('contains the statutory holidays with unique ids and a valid schema', () => {
    // 10 statutory days + Whit Sunday (always a Sunday, listed for completeness).
    expect(holidays).toHaveLength(11);
    expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(11);
    for (const holiday of holidays) {
      expect(validateHoliday(holiday)).toBe(true);
      expect(holiday.countryCode).toBe('BE');
      expect(holiday.official).toBe(true);
      expect(holiday.defaultNonWorking).toBe(true);
    }
  });

  it('computes fixed and movable dates for 2025', () => {
    expect(byId(holidays, 'be-nieuwjaarsdag').date).toBe('2025-01-01');
    expect(byId(holidays, 'be-paasmaandag').date).toBe('2025-04-21');
    expect(byId(holidays, 'be-arbeid').date).toBe('2025-05-01');
    expect(byId(holidays, 'be-hemelvaartsdag').date).toBe('2025-05-29');
    expect(byId(holidays, 'be-eerste-pinksterdag').date).toBe('2025-06-08');
    expect(byId(holidays, 'be-tweede-pinksterdag').date).toBe('2025-06-09');
    expect(byId(holidays, 'be-nationale-feestdag').date).toBe('2025-07-21');
    expect(byId(holidays, 'be-olv-hemelvaart').date).toBe('2025-08-15');
    expect(byId(holidays, 'be-allerheiligen').date).toBe('2025-11-01');
    expect(byId(holidays, 'be-wapenstilstand').date).toBe('2025-11-11');
    expect(byId(holidays, 'be-kerstmis').date).toBe('2025-12-25');
  });

  it('does not include Good Friday or the federal King feast (15 November)', () => {
    expect(holidays.some((holiday) => holiday.date === '2025-04-18')).toBe(false);
    expect(holidays.some((holiday) => holiday.date === '2025-11-15')).toBe(false);
  });

  it('computes movable dates for another year', () => {
    const holidays2026 = getBelgianHolidays(2026);
    expect(byId(holidays2026, 'be-paasmaandag').date).toBe('2026-04-06');
    expect(byId(holidays2026, 'be-hemelvaartsdag').date).toBe('2026-05-14');
    expect(byId(holidays2026, 'be-tweede-pinksterdag').date).toBe('2026-05-25');
  });
});

describe('Belgium in the country registry', () => {
  it('is supported next to NL; other countries still throw', () => {
    expect(isCountrySupported('BE')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual(['NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR']);
    expect(() => getHolidaysForYear('XX', 2025)).toThrow(/Unsupported country/);
  });

  it('returns the BE configuration and its community regions', () => {
    const config = getCountryConfig('BE');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('nl-BE');
    expect(config.firstDayOfWeek).toBe(1);
    expect(config.defaultWorkingDays).toEqual([1, 2, 3, 4, 5]);
    const regions = getRegionsForCountry('BE');
    expect(regions).toHaveLength(4);
    expect(regions.map((region) => region.code)).toEqual(['BRU', 'VLG', 'FRG', 'DIG']);
    expect(getRegionHolidaysForYear('BE', 'NB', 2025)).toEqual([]);
  });

  it('resolves BE holidays with user overrides through the holiday engine', () => {
    const holidays = resolveHolidaysForYear('BE', 2025, {
      holidayOverrides: { 'be-arbeid': { nonWorking: false } },
    });
    expect(byId(holidays, 'be-arbeid').isNonWorking).toBe(false);
    expect(byId(holidays, 'be-kerstmis').isNonWorking).toBe(true);
  });

  it('produces the same dates regardless of interface language', () => {
    const dutch = getHolidaysForYear('BE', 2025, { language: 'nl' });
    const english = getHolidaysForYear('BE', 2025, { language: 'en' });
    expect(english.map((holiday) => holiday.date)).toEqual(dutch.map((holiday) => holiday.date));
  });
});
