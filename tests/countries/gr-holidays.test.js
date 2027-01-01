import { describe, it, expect } from 'vitest';
import { getGreekHolidaysForYear } from '../../src/countries/gr/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Greece holidays (GR)', () => {
  it('returns 13 official public holidays, all valid against the shared schema', () => {
    const holidays = getGreekHolidaysForYear(2026);
    expect(holidays).toHaveLength(13);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('GR');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('calculates movable holidays from the Orthodox Easter 2026', () => {
    const holidays = getGreekHolidaysForYear(2026);
    // Orthodox Easter 2026: 12 April.
    expect(byId(holidays, 'gr-schoon-maandag').date).toBe('2026-02-23');
    expect(byId(holidays, 'gr-goede-vrijdag').date).toBe('2026-04-10');
    expect(byId(holidays, 'gr-eerste-paasdag').date).toBe('2026-04-12');
    expect(byId(holidays, 'gr-tweede-paasdag').date).toBe('2026-04-13');
    expect(byId(holidays, 'gr-tweede-pinksterdag').date).toBe('2026-06-01');
  });

  it('uses the fixed days', () => {
    const holidays = getGreekHolidaysForYear(2026);
    expect(byId(holidays, 'gr-nieuwjaarsdag').date).toBe('2026-01-01');
    expect(byId(holidays, 'gr-driekoningen').date).toBe('2026-01-06');
    expect(byId(holidays, 'gr-onafhankelijkheid').date).toBe('2026-03-25');
    expect(byId(holidays, 'gr-arbeid').date).toBe('2026-05-01');
    expect(byId(holidays, 'gr-olv-hemelvaart').date).toBe('2026-08-15');
    expect(byId(holidays, 'gr-ochi-dag').date).toBe('2026-10-28');
    expect(byId(holidays, 'gr-eerste-kerstdag').date).toBe('2026-12-25');
    expect(byId(holidays, 'gr-tweede-kerstdag').date).toBe('2026-12-26');
  });

  it('returns the GR configuration and is registered', () => {
    const config = getCountryConfig('GR');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('el-GR');
    expect(isCountrySupported('GR')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('GR');
    expect(getHolidaysForYear('GR', 2026)).toHaveLength(13);
  });
});
