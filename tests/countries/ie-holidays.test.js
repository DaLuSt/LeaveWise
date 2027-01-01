import { describe, it, expect } from 'vitest';
import { getIrishHolidaysForYear } from '../../src/countries/ie/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Ireland holidays (IE)', () => {
  it('returns 10 public holidays, all valid against the shared schema', () => {
    const holidays = getIrishHolidaysForYear(2026);
    expect(holidays).toHaveLength(10);
    for (const holiday of holidays) {
      expect(() => validateHoliday(holiday)).not.toThrow();
      expect(holiday.countryCode).toBe('IE');
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('calculates the Monday bank holidays for 2026', () => {
    const holidays = getIrishHolidaysForYear(2026);
    // 1 February 2026 is a Sunday, so St Brigid's Day moves to Monday 2 February.
    expect(byId(holidays, 'ie-sint-brigid').date).toBe('2026-02-02');
    expect(byId(holidays, 'ie-paasmaandag').date).toBe('2026-04-06');
    expect(byId(holidays, 'ie-mei').date).toBe('2026-05-04');
    expect(byId(holidays, 'ie-juni-bankholiday').date).toBe('2026-06-01');
    expect(byId(holidays, 'ie-augustus-bankholiday').date).toBe('2026-08-03');
    expect(byId(holidays, 'ie-oktober-bankholiday').date).toBe('2026-10-26');
  });

  it('keeps St Brigid’s Day on 1 February when that is a Friday', () => {
    // 1 February 2019 was a Friday.
    const holidays = getIrishHolidaysForYear(2019);
    expect(byId(holidays, 'ie-sint-brigid').date).toBe('2019-02-01');
  });

  it('uses the fixed days and does not list Good Friday', () => {
    const holidays = getIrishHolidaysForYear(2026);
    expect(byId(holidays, 'ie-nieuwjaarsdag').date).toBe('2026-01-01');
    expect(byId(holidays, 'ie-sint-patrick').date).toBe('2026-03-17');
    expect(byId(holidays, 'ie-eerste-kerstdag').date).toBe('2026-12-25');
    expect(byId(holidays, 'ie-tweede-kerstdag').date).toBe('2026-12-26');
    expect(holidays.some((holiday) => holiday.date === '2026-04-03')).toBe(false);
  });

  it('returns the IE configuration and is registered', () => {
    const config = getCountryConfig('IE');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('en-IE');
    expect(isCountrySupported('IE')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toContain('IE');
    expect(getHolidaysForYear('IE', 2026)).toHaveLength(10);
  });
});
