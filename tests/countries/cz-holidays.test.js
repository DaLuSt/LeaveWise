import { describe, it, expect } from 'vitest';
import { getCzechHolidaysForYear } from '../../src/countries/cz/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Czechia holidays (CZ)', () => {
  it('returns 13 nationwide non-working days, all valid against the shared schema', () => {
    const holidays = getCzechHolidaysForYear(2025);
    expect(holidays).toHaveLength(13);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('CZ');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('uses the fixed state and other holidays of law 245/2000 Sb.', () => {
    const holidays = getCzechHolidaysForYear(2025);
    expect(byId(holidays, 'cz-nieuwjaarsdag').date).toBe('2025-01-01');
    expect(byId(holidays, 'cz-arbeid').date).toBe('2025-05-01');
    expect(byId(holidays, 'cz-overwinning').date).toBe('2025-05-08');
    expect(byId(holidays, 'cz-cyrillus').date).toBe('2025-07-05');
    expect(byId(holidays, 'cz-jan-hus').date).toBe('2025-07-06');
    expect(byId(holidays, 'cz-staatlikheid').date).toBe('2025-09-28');
    expect(byId(holidays, 'cz-onafhankelijkheid').date).toBe('2025-10-28');
    expect(byId(holidays, 'cz-vrijheid-democratie').date).toBe('2025-11-17');
    expect(byId(holidays, 'cz-kerstavond').date).toBe('2025-12-24');
    expect(byId(holidays, 'cz-eerste-kerstdag').date).toBe('2025-12-25');
    expect(byId(holidays, 'cz-tweede-kerstdag').date).toBe('2025-12-26');
  });

  it('calculates movable holidays from the Western Easter', () => {
    const holidays = getCzechHolidaysForYear(2025);
    // Western Easter 2025: 20 April.
    expect(byId(holidays, 'cz-goede-vrijdag').date).toBe('2025-04-18');
    expect(byId(holidays, 'cz-tweede-paasdag').date).toBe('2025-04-21');
  });

  it('returns the CZ configuration and is registered', () => {
    const config = getCountryConfig('CZ');
    expect(config.currency).toBe('CZK');
    expect(config.defaultLocale).toBe('cs-CZ');
    expect(isCountrySupported('CZ')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('CZ');
    expect(getHolidaysForYear('CZ', 2026)).toHaveLength(13);
  });
});
