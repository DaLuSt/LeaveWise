import { describe, it, expect } from 'vitest';
import { getCroatianHolidaysForYear } from '../../src/countries/hr/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Croatia holidays (HR)', () => {
  it('returns 14 nationwide days, all valid against the shared schema', () => {
    const holidays = getCroatianHolidaysForYear(2025);
    expect(holidays).toHaveLength(14);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('HR');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('uses fixed dates according to the law (NN 110/2019, amended NN 72/2025)', () => {
    const holidays = getCroatianHolidaysForYear(2025);
    expect(byId(holidays, 'hr-nieuwjaarsdag').date).toBe('2025-01-01');
    expect(byId(holidays, 'hr-driekoningen').date).toBe('2025-01-06');
    expect(byId(holidays, 'hr-arbeid').date).toBe('2025-05-01');
    // Statehood Day is 30 May since 2020 (25 June applied until 2001).
    expect(byId(holidays, 'hr-staatlikheid').date).toBe('2025-05-30');
    expect(byId(holidays, 'hr-antifascisme').date).toBe('2025-06-22');
    expect(byId(holidays, 'hr-overwinning').date).toBe('2025-08-05');
    expect(byId(holidays, 'hr-olv-hemelvaart').date).toBe('2025-08-15');
    expect(byId(holidays, 'hr-allerheiligen').date).toBe('2025-11-01');
    // 18 November became a non-working day in 2020.
    expect(byId(holidays, 'hr-herdenking').date).toBe('2025-11-18');
    expect(byId(holidays, 'hr-eerste-kerstdag').date).toBe('2025-12-25');
    expect(byId(holidays, 'hr-tweede-kerstdag').date).toBe('2025-12-26');
  });

  it('calculates movable holidays from the Western Easter', () => {
    const holidays = getCroatianHolidaysForYear(2025);
    // Western Easter 2025: 20 April.
    expect(byId(holidays, 'hr-eerste-paasdag').date).toBe('2025-04-20');
    expect(byId(holidays, 'hr-tweede-paasdag').date).toBe('2025-04-21');
    // Corpus Christi (Tijelovo) = Easter + 60 days.
    expect(byId(holidays, 'hr-tijelovo').date).toBe('2025-06-19');
  });

  it('returns the HR configuration and is registered', () => {
    const config = getCountryConfig('HR');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('hr-HR');
    expect(isCountrySupported('HR')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('HR');
    expect(getHolidaysForYear('HR', 2026)).toHaveLength(14);
  });
});
