import { describe, it, expect } from 'vitest';
import { getSwedishHolidaysForYear } from '../../src/countries/se/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getRegionsForCountry,
  getHolidaysForYear,
  getRegionalHolidaysForYear,
} from '../../src/countries/registry.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Swedish national holidays (SE)', () => {
  it('returns all 13 official dates for 2024–2026 with a valid schema', () => {
    for (const year of [2024, 2025, 2026]) {
      const holidays = getSwedishHolidaysForYear(year);
      expect(holidays).toHaveLength(13);
      expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(13);
      for (const holiday of holidays) {
        expect(validateHoliday(holiday)).toBe(true);
        expect(holiday.countryCode).toBe('SE');
        expect(holiday.official).toBe(true);
        expect(holiday.isNonWorking).toBe(true);
        expect(holiday.regions).toEqual(['*']);
      }
      const dates = holidays.map((holiday) => holiday.date);
      expect(dates).toEqual([...dates].sort());
    }
  });

  it('calculates the Christian holidays from Western Easter', () => {
    const expected = {
      2024: {
        'se-goede-vrijdag': '2024-03-29',
        'se-eerste-paasdag': '2024-03-31',
        'se-tweede-paasdag': '2024-04-01',
        'se-hemelvaartsdag': '2024-05-09',
        'se-eerste-pinksterdag': '2024-05-19',
      },
      2025: {
        'se-goede-vrijdag': '2025-04-18',
        'se-eerste-paasdag': '2025-04-20',
        'se-tweede-paasdag': '2025-04-21',
        'se-hemelvaartsdag': '2025-05-29',
        'se-eerste-pinksterdag': '2025-06-08',
      },
      2026: {
        'se-goede-vrijdag': '2026-04-03',
        'se-eerste-paasdag': '2026-04-05',
        'se-tweede-paasdag': '2026-04-06',
        'se-hemelvaartsdag': '2026-05-14',
        'se-eerste-pinksterdag': '2026-05-24',
      },
    };
    for (const [year, dates] of Object.entries(expected)) {
      const holidays = getSwedishHolidaysForYear(Number(year));
      for (const [id, date] of Object.entries(dates)) {
        expect(byId(holidays, id).date, id).toBe(date);
      }
    }
  });

  it('uses the fixed national dates and excludes the de facto eves', () => {
    const holidays = getSwedishHolidaysForYear(2026);
    const expected = {
      'se-nieuwjaarsdag': '2026-01-01',
      'se-driekoningen': '2026-01-06',
      'se-arbeid': '2026-05-01',
      'se-nationale-dag': '2026-06-06',
      'se-eerste-kerstdag': '2026-12-25',
      'se-tweede-kerstdag': '2026-12-26',
    };
    for (const [id, date] of Object.entries(expected)) {
      expect(byId(holidays, id).date, id).toBe(date);
    }
    expect(holidays.some((holiday) => holiday.date === '2026-06-19')).toBe(false);
    expect(holidays.some((holiday) => holiday.date === '2026-12-24')).toBe(false);
    expect(holidays.some((holiday) => holiday.date === '2026-12-31')).toBe(false);
  });

  it('places Midsummer Day and All Saints Day on the correct Saturdays', () => {
    const expected = {
      2024: { midsummer: '2024-06-22', allSaints: '2024-11-02' },
      2025: { midsummer: '2025-06-21', allSaints: '2025-11-01' },
      2026: { midsummer: '2026-06-20', allSaints: '2026-10-31' },
      2027: { midsummer: '2027-06-26', allSaints: '2027-11-06' },
    };
    for (const [year, dates] of Object.entries(expected)) {
      const holidays = getSwedishHolidaysForYear(Number(year));
      expect(byId(holidays, 'se-midsommardag').date).toBe(dates.midsummer);
      expect(byId(holidays, 'se-allerheiligen').date).toBe(dates.allSaints);
    }
  });

  it('keeps both entries when National Day and Pentecost coincide', () => {
    const holidays = getSwedishHolidaysForYear(2049);
    expect(byId(holidays, 'se-nationale-dag').date).toBe('2049-06-06');
    expect(byId(holidays, 'se-eerste-pinksterdag').date).toBe('2049-06-06');
    expect(holidays).toHaveLength(13);
    expect(new Set(holidays.map((holiday) => holiday.date)).size).toBe(12);
  });
});

describe('Sweden in the country registry', () => {
  it('is supported with SEK and no regional holiday list', () => {
    expect(isCountrySupported('SE')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual([
      'NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR',
    ]);
    const config = getCountryConfig('SE');
    expect(config.currency).toBe('SEK');
    expect(config.defaultLocale).toBe('sv-SE');
    expect(config.firstDayOfWeek).toBe(1);
    expect(getRegionsForCountry('SE')).toEqual([]);
    expect(getRegionalHolidaysForYear('SE', 2026)).toEqual([]);
    expect(getHolidaysForYear('SE', 2026)).toHaveLength(13);
  });

  it('produces the same dates regardless of interface language', () => {
    const reference = getHolidaysForYear('SE', 2026, { language: 'nl' });
    for (const language of ['en', 'fr', 'de', 'es']) {
      const localized = getHolidaysForYear('SE', 2026, { language });
      expect(localized.map((holiday) => holiday.date), language).toEqual(reference.map((holiday) => holiday.date));
    }
  });
});
