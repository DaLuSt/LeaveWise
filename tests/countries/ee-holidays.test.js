import { describe, it, expect } from 'vitest';
import { getEstonianHolidaysForYear } from '../../src/countries/ee/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Estonia holidays (EE)', () => {
  it('returns 12 statutory non-working days, all valid against the shared schema', () => {
    const holidays = getEstonianHolidaysForYear(2026);
    expect(holidays).toHaveLength(12);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('EE');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('uses the fixed national and public holidays', () => {
    const holidays = getEstonianHolidaysForYear(2026);
    expect(byId(holidays, 'ee-nieuwjaarsdag').date).toBe('2026-01-01');
    expect(byId(holidays, 'ee-iseseisvuspaev').date).toBe('2026-02-24');
    expect(byId(holidays, 'ee-arbeid').date).toBe('2026-05-01');
    expect(byId(holidays, 'ee-overwinning').date).toBe('2026-06-23');
    expect(byId(holidays, 'ee-midsommar').date).toBe('2026-06-24');
    expect(byId(holidays, 'ee-onafhankelijkheid').date).toBe('2026-08-20');
    expect(byId(holidays, 'ee-kerstavond').date).toBe('2026-12-24');
    expect(byId(holidays, 'ee-eerste-kerstdag').date).toBe('2026-12-25');
    expect(byId(holidays, 'ee-tweede-kerstdag').date).toBe('2026-12-26');
  });

  it('calculates movable holidays from the Western Easter 2026', () => {
    const holidays = getEstonianHolidaysForYear(2026);
    // Western Easter 2026: 5 April.
    expect(byId(holidays, 'ee-goede-vrijdag').date).toBe('2026-04-03');
    expect(byId(holidays, 'ee-eerste-paasdag').date).toBe('2026-04-05');
    expect(byId(holidays, 'ee-eerste-pinksterdag').date).toBe('2026-05-24');
    // Estonia has no Easter Monday or Whit Monday.
    expect(byId(holidays, 'ee-tweede-paasdag')).toBeUndefined();
    expect(byId(holidays, 'ee-tweede-pinksterdag')).toBeUndefined();
  });

  it('returns the EE configuration and is registered', () => {
    const config = getCountryConfig('EE');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('et-EE');
    expect(isCountrySupported('EE')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('EE');
    expect(getHolidaysForYear('EE', 2026)).toHaveLength(12);
  });
});
