import { describe, it, expect } from 'vitest';
import { getCypriotHolidaysForYear } from '../../src/countries/cy/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Cyprus holidays (CY)', () => {
  it('returns 16 nationwide days, all valid against the shared schema', () => {
    const holidays = getCypriotHolidaysForYear(2026);
    expect(holidays).toHaveLength(16);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('CY');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('uses fixed dates including Epiphany on 6 January', () => {
    const holidays = getCypriotHolidaysForYear(2026);
    expect(byId(holidays, 'cy-nieuwjaarsdag').date).toBe('2026-01-01');
    expect(byId(holidays, 'cy-driekoningen').date).toBe('2026-01-06');
    expect(byId(holidays, 'cy-griekse-onafhankelijkheid').date).toBe('2026-03-25');
    expect(byId(holidays, 'cy-nationale-feestdag').date).toBe('2026-04-01');
    expect(byId(holidays, 'cy-arbeid').date).toBe('2026-05-01');
    expect(byId(holidays, 'cy-olv-hemelvaart').date).toBe('2026-08-15');
    expect(byId(holidays, 'cy-onafhankelijkheid').date).toBe('2026-10-01');
    expect(byId(holidays, 'cy-ochi-dag').date).toBe('2026-10-28');
    expect(byId(holidays, 'cy-eerste-kerstdag').date).toBe('2026-12-25');
    expect(byId(holidays, 'cy-tweede-kerstdag').date).toBe('2026-12-26');
  });

  it('calculates movable holidays from the Orthodox Easter 2026', () => {
    const holidays = getCypriotHolidaysForYear(2026);
    // Orthodox Easter 2026: 12 April.
    expect(byId(holidays, 'cy-eerste-paasdag').date).toBe('2026-04-12');
    expect(byId(holidays, 'cy-goede-vrijdag').date).toBe('2026-04-10');
    expect(byId(holidays, 'cy-stille-zaterdag').date).toBe('2026-04-11');
    expect(byId(holidays, 'cy-tweede-paasdag').date).toBe('2026-04-13');
    expect(byId(holidays, 'cy-schoon-maandag').date).toBe('2026-02-23');
    expect(byId(holidays, 'cy-pinkstermaandag').date).toBe('2026-06-01');
  });

  it('calculates movable holidays from the Orthodox Easter 2027', () => {
    const holidays = getCypriotHolidaysForYear(2027);
    // Orthodox Easter 2027: 2 May (differs from the Western Easter).
    expect(byId(holidays, 'cy-eerste-paasdag').date).toBe('2027-05-02');
    expect(byId(holidays, 'cy-goede-vrijdag').date).toBe('2027-04-30');
    expect(byId(holidays, 'cy-tweede-paasdag').date).toBe('2027-05-03');
  });

  it('returns the CY configuration and is registered', () => {
    const config = getCountryConfig('CY');
    expect(config.currency).toBe('EUR');
    expect(isCountrySupported('CY')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('CY');
    expect(getHolidaysForYear('CY', 2026)).toHaveLength(16);
  });
});
