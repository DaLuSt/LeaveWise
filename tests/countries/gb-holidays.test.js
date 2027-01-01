import { describe, it, expect } from 'vitest';
import {
  getBritishHolidaysForYear,
  firstWeekdayOfMonth,
  lastWeekdayOfMonth,
} from '../../src/countries/gb/holidays.js';
import { gbRegions } from '../../src/countries/gb/regions.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getRegionsForCountry,
  getHolidaysForYear,
} from '../../src/countries/registry.js';
import { resolveHolidaysForYear } from '../../src/engine/holiday-engine.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);
const actualDates = (holidays) =>
  holidays.filter((holiday) => !holiday.isSubstitute).map((holiday) => holiday.date);
const substituteDates = (holidays) =>
  holidays.filter((holiday) => holiday.isSubstitute).map((holiday) => holiday.date);

describe('weekday helpers', () => {
  it('computes first and last Mondays of a month', () => {
    expect(firstWeekdayOfMonth(2025, 5, 1)).toBe('2025-05-05');
    expect(lastWeekdayOfMonth(2025, 5, 1)).toBe('2025-05-26');
    expect(firstWeekdayOfMonth(2025, 8, 1)).toBe('2025-08-04');
    expect(lastWeekdayOfMonth(2025, 8, 1)).toBe('2025-08-25');
  });
});

describe('nationwide bank holidays 2025 (no region selected)', () => {
  const holidays = getBritishHolidaysForYear(2025);

  it('contains 6 nationwide holidays with a valid schema', () => {
    expect(holidays).toHaveLength(6);
    expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(6);
    for (const holiday of holidays) {
      expect(validateHoliday(holiday)).toBe(true);
      expect(holiday.countryCode).toBe('GB');
      expect(holiday.official).toBe(true);
      expect(holiday.regions).toEqual(['*']);
    }
  });

  it('computes fixed and movable dates', () => {
    expect(byId(holidays, 'gb-nieuwjaarsdag').date).toBe('2025-01-01');
    expect(byId(holidays, 'gb-goede-vrijdag').date).toBe('2025-04-18');
    expect(byId(holidays, 'gb-vroege-mei').date).toBe('2025-05-05');
    expect(byId(holidays, 'gb-lente').date).toBe('2025-05-26');
    expect(byId(holidays, 'gb-kerstmis').date).toBe('2025-12-25');
    expect(byId(holidays, 'gb-tweede-kerstdag').date).toBe('2025-12-26');
  });

  it('adds no nation-specific holidays without a valid region', () => {
    expect(byId(holidays, 'gb-paasmaandag')).toBeUndefined();
    expect(byId(holidays, 'gb-zomer')).toBeUndefined();
    expect(getBritishHolidaysForYear(2025, { region: 'XX' })).toHaveLength(6);
  });
});

describe('England and Wales 2025', () => {
  it('has 8 bank holidays and no substitutes in 2025', () => {
    const england = getBritishHolidaysForYear(2025, { region: 'ENG' });
    const wales = getBritishHolidaysForYear(2025, { region: 'WAL' });
    const expected = [
      '2025-01-01',
      '2025-04-18',
      '2025-04-21',
      '2025-05-05',
      '2025-05-26',
      '2025-08-25',
      '2025-12-25',
      '2025-12-26',
    ];
    expect(actualDates(england)).toEqual(expected);
    expect(substituteDates(england)).toEqual([]);
    expect(actualDates(wales)).toEqual(expected);
    for (const holiday of england) {
      expect(validateHoliday(holiday)).toBe(true);
    }
  });

  it('applies the Summer bank holiday on the last Monday of August', () => {
    const holidays = getBritishHolidaysForYear(2025, { region: 'ENG' });
    expect(byId(holidays, 'gb-zomer').date).toBe('2025-08-25');
    expect(byId(holidays, 'gb-paasmaandag').date).toBe('2025-04-21');
  });
});

describe('Scotland 2025', () => {
  const holidays = getBritishHolidaysForYear(2025, { region: 'SCT' });

  it('has 9 actual bank holidays, no Easter Monday and a St Andrew substitute', () => {
    expect(actualDates(holidays)).toEqual([
      '2025-01-01',
      '2025-01-02',
      '2025-04-18',
      '2025-05-05',
      '2025-05-26',
      '2025-08-04',
      '2025-11-30',
      '2025-12-25',
      '2025-12-26',
    ]);
    expect(byId(holidays, 'gb-paasmaandag')).toBeUndefined();
    expect(byId(holidays, 'gb-zomer').date).toBe('2025-08-04');
    // 30 November 2025 was a Sunday: substitute on Monday 1 December.
    expect(substituteDates(holidays)).toEqual(['2025-12-01']);
    const substitute = byId(holidays, 'gb-sint-andreas-substitut');
    expect(substitute.isSubstitute).toBe(true);
    expect(substitute.nameKey).toBe('holidays.gb-sint-andreas');
    expect(substitute.regions).toEqual(['SCT']);
    for (const holiday of holidays) {
      expect(validateHoliday(holiday)).toBe(true);
    }
  });
});

describe('Northern Ireland 2025', () => {
  const holidays = getBritishHolidaysForYear(2025, { region: 'NIR' });

  it('has 10 actual bank holidays including St Patrick and the Boyne', () => {
    expect(actualDates(holidays)).toEqual([
      '2025-01-01',
      '2025-03-17',
      '2025-04-18',
      '2025-04-21',
      '2025-05-05',
      '2025-05-26',
      '2025-07-12',
      '2025-08-25',
      '2025-12-25',
      '2025-12-26',
    ]);
    // 12 July 2025 was a Saturday: substitute on Monday 14 July.
    expect(substituteDates(holidays)).toEqual(['2025-07-14']);
    expect(byId(holidays, 'gb-boyne-substitut').isSubstitute).toBe(true);
  });
});

describe('substitute weekday rule', () => {
  it('moves Christmas and Boxing Day substitutes to 27 and 28 December 2027', () => {
    // 25 December 2027 is a Saturday, 26 December a Sunday.
    const holidays = getBritishHolidaysForYear(2027, { region: 'ENG' });
    expect(substituteDates(holidays)).toEqual(['2027-12-27', '2027-12-28']);
    expect(byId(holidays, 'gb-kerstmis-substitut').date).toBe('2027-12-27');
    expect(byId(holidays, 'gb-tweede-kerstdag-substitut').date).toBe('2027-12-28');
  });

  it('adds a Boxing Day substitute on 28 December 2026', () => {
    // 26 December 2026 is a Saturday; Christmas Day is a Friday.
    const holidays = getBritishHolidaysForYear(2026, { region: 'ENG' });
    expect(substituteDates(holidays)).toEqual(['2026-12-28']);
  });

  it('adds a New Year substitute on 3 January 2022 and avoids the Boxing Day collision', () => {
    // 1 January 2022 was a Saturday; Christmas Day was a Sunday while
    // Boxing Day (Monday 26 December) was already a bank holiday.
    const holidays = getBritishHolidaysForYear(2022, { region: 'ENG' });
    expect(substituteDates(holidays)).toEqual(['2022-01-03', '2022-12-27']);
  });

  it('keeps the original weekend holiday next to its substitute', () => {
    const holidays = getBritishHolidaysForYear(2027, { region: 'ENG' });
    expect(byId(holidays, 'gb-kerstmis').date).toBe('2027-12-25');
    expect(byId(holidays, 'gb-tweede-kerstdag').date).toBe('2027-12-26');
  });
});

describe('United Kingdom in the country registry', () => {
  it('is supported next to NL, BE, DE and FR', () => {
    expect(isCountrySupported('GB')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual(['NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR']);
    expect(() => getHolidaysForYear('XX', 2025)).toThrow(/Unsupported country/);
  });

  it('returns the GB configuration and the four nations', () => {
    const config = getCountryConfig('GB');
    expect(config.currency).toBe('GBP');
    expect(config.defaultLocale).toBe('en-GB');
    expect(config.holidaysSource).toBe('https://www.gov.uk/bank-holidays');
    expect(gbRegions.map((region) => region.code)).toEqual(['ENG', 'WAL', 'SCT', 'NIR']);
    expect(getRegionsForCountry('GB')).toHaveLength(4);
  });

  it('applies region and overrides through the holiday engine', () => {
    const holidays = resolveHolidaysForYear('GB', 2025, {
      region: 'SCT',
      holidayOverrides: { 'gb-goede-vrijdag': { nonWorking: false } },
    });
    expect(byId(holidays, 'gb-goede-vrijdag').isNonWorking).toBe(false);
    expect(byId(holidays, 'gb-sint-andreas-substitut').isNonWorking).toBe(true);
  });

  it('produces the same dates regardless of interface language', () => {
    const dutch = getHolidaysForYear('GB', 2025, { language: 'nl', region: 'NIR' });
    const english = getHolidaysForYear('GB', 2025, { language: 'en', region: 'NIR' });
    expect(english.map((holiday) => holiday.date)).toEqual(dutch.map((holiday) => holiday.date));
  });
});
