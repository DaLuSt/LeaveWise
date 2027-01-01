import { describe, it, expect } from 'vitest';
import { getMalteseHolidaysForYear } from '../../src/countries/mt/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Malta holidays (MT)', () => {
  it('returns 14 official holidays, all valid against the shared schema', () => {
    const holidays = getMalteseHolidaysForYear(2026);
    expect(holidays).toHaveLength(14);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('MT');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('calculates Good Friday and the national holidays', () => {
    const holidays = getMalteseHolidaysForYear(2026);
    expect(byId(holidays, 'mt-goede-vrijdag').date).toBe('2026-04-03');
    expect(byId(holidays, 'mt-vrijheidsdag').date).toBe('2026-03-31');
    expect(byId(holidays, 'mt-sette-giugno').date).toBe('2026-06-07');
    expect(byId(holidays, 'mt-overwinning').date).toBe('2026-09-08');
    expect(byId(holidays, 'mt-onafhankelijkheid').date).toBe('2026-09-21');
    expect(byId(holidays, 'mt-republiekdag').date).toBe('2026-12-13');
    expect(byId(getMalteseHolidaysForYear(2027), 'mt-goede-vrijdag').date).toBe('2027-03-26');
  });

  it('does not include traditional feasts or Boxing Day as public holidays', () => {
    const holidays = getMalteseHolidaysForYear(2026);
    expect(holidays.some((holiday) => holiday.date === '2026-12-26')).toBe(false);
    expect(holidays.some((holiday) => holiday.date === '2026-11-29')).toBe(false);
    expect(holidays.some((holiday) => holiday.date === '2026-04-06')).toBe(false);
  });

  it('returns the MT configuration and is registered', () => {
    const config = getCountryConfig('MT');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('mt-MT');
    expect(isCountrySupported('MT')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('MT');
    expect(getHolidaysForYear('MT', 2026)).toHaveLength(14);
  });
});
