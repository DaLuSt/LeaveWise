import { describe, it, expect } from 'vitest';
import { getLatvianHolidaysForYear } from '../../src/countries/lv/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Latvia holidays (LV)', () => {
  it('returns the 15 recurring official dates, all valid against the shared schema', () => {
    const holidays = getLatvianHolidaysForYear(2026);
    expect(holidays).toHaveLength(15);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('LV');
      expect(holiday.isNonWorking).toBe(true);
    }
    expect(holidays.filter((holiday) => holiday.id === 'lv-arbeid')).toHaveLength(1);
  });

  it('calculates Easter, Mother’s Day and Pentecost', () => {
    const holidays = getLatvianHolidaysForYear(2026);
    expect(byId(holidays, 'lv-goede-vrijdag').date).toBe('2026-04-03');
    expect(byId(holidays, 'lv-eerste-paasdag').date).toBe('2026-04-05');
    expect(byId(holidays, 'lv-tweede-paasdag').date).toBe('2026-04-06');
    expect(byId(holidays, 'lv-moedersdag').date).toBe('2026-05-10');
    expect(byId(holidays, 'lv-pinksteren').date).toBe('2026-05-24');
    expect(byId(holidays, 'lv-kerstavond').date).toBe('2026-12-24');
    expect(byId(holidays, 'lv-oudjaarsdag').date).toBe('2026-12-31');
  });

  it('adds a next-working-day substitute when 4 May falls on a weekend', () => {
    const holidays2024 = getLatvianHolidaysForYear(2024);
    expect(holidays2024).toHaveLength(16);
    expect(byId(holidays2024, 'lv-onafhankelijkheid').date).toBe('2024-05-04');
    expect(byId(holidays2024, 'lv-onafhankelijkheid-vervanging')).toMatchObject({
      date: '2024-05-06',
      isSubstitute: true,
    });

    const holidays2025 = getLatvianHolidaysForYear(2025);
    expect(byId(holidays2025, 'lv-onafhankelijkheid-vervanging').date).toBe('2025-05-05');
  });

  it('adds a next-working-day substitute when 18 November falls on a weekend', () => {
    const holidays = getLatvianHolidaysForYear(2023);
    expect(byId(holidays, 'lv-proclamatie').date).toBe('2023-11-18');
    expect(byId(holidays, 'lv-proclamatie-vervanging').date).toBe('2023-11-20');
  });

  it('returns the LV configuration and is registered', () => {
    const config = getCountryConfig('LV');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('lv-LV');
    expect(isCountrySupported('LV')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('LV');
    expect(getHolidaysForYear('LV', 2026)).toHaveLength(15);
  });
});
