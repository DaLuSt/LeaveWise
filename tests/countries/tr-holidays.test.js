import { describe, it, expect } from 'vitest';
import { getTurkishHolidaysForYear } from '../../src/countries/tr/holidays.js';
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

describe('Turkish national and religious holidays (TR)', () => {
  it('returns 17 entries for 2024–2028: 14 full days and 3 half days', () => {
    for (const year of [2024, 2025, 2026, 2027, 2028]) {
      const holidays = getTurkishHolidaysForYear(year);
      expect(holidays).toHaveLength(17);
      expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(17);
      expect(holidays.filter((holiday) => holiday.isNonWorking)).toHaveLength(14);
      const halfDays = holidays.filter((holiday) => holiday.halfDay);
      expect(halfDays).toHaveLength(3);
      for (const holiday of holidays) {
        expect(validateHoliday(holiday)).toBe(true);
        expect(holiday.countryCode).toBe('TR');
        expect(holiday.official).toBe(true);
      }
      for (const holiday of halfDays) {
        expect(holiday.startTime).toBe('13:00');
        expect(holiday.defaultNonWorking).toBe(false);
        expect(holiday.isNonWorking).toBe(false);
      }
    }
  });

  it('uses the fixed national dates and the Republic Day half day', () => {
    const holidays = getTurkishHolidaysForYear(2026);
    const expected = {
      'tr-nieuwjaarsdag': '2026-01-01',
      'tr-ulusal-egemenlik': '2026-04-23',
      'tr-arbeid': '2026-05-01',
      'tr-ataturk': '2026-05-19',
      'tr-democratie': '2026-07-15',
      'tr-zafer': '2026-08-30',
      'tr-cumhuriyet-arefe': '2026-10-28',
      'tr-cumhuriyet': '2026-10-29',
    };
    for (const [id, date] of Object.entries(expected)) {
      expect(byId(holidays, id).date, id).toBe(date);
    }
    expect(byId(holidays, 'tr-cumhuriyet-arefe')).toMatchObject({ halfDay: true, isNonWorking: false });
    expect(byId(holidays, 'tr-cumhuriyet').halfDay).toBeUndefined();
    expect(byId(holidays, 'tr-cumhuriyet').isNonWorking).toBe(true);
  });

  it('matches the official Diyanet religious feast dates for 2024–2028', () => {
    const expected = {
      2024: { ramadanEve: '2024-04-09', ramadan: ['2024-04-10', '2024-04-11', '2024-04-12'], kurbanEve: '2024-06-15', kurban: ['2024-06-16', '2024-06-17', '2024-06-18', '2024-06-19'] },
      2025: { ramadanEve: '2025-03-29', ramadan: ['2025-03-30', '2025-03-31', '2025-04-01'], kurbanEve: '2025-06-05', kurban: ['2025-06-06', '2025-06-07', '2025-06-08', '2025-06-09'] },
      2026: { ramadanEve: '2026-03-19', ramadan: ['2026-03-20', '2026-03-21', '2026-03-22'], kurbanEve: '2026-05-26', kurban: ['2026-05-27', '2026-05-28', '2026-05-29', '2026-05-30'] },
      2027: { ramadanEve: '2027-03-08', ramadan: ['2027-03-09', '2027-03-10', '2027-03-11'], kurbanEve: '2027-05-15', kurban: ['2027-05-16', '2027-05-17', '2027-05-18', '2027-05-19'] },
      2028: { ramadanEve: '2028-02-25', ramadan: ['2028-02-26', '2028-02-27', '2028-02-28'], kurbanEve: '2028-05-04', kurban: ['2028-05-05', '2028-05-06', '2028-05-07', '2028-05-08'] },
    };
    for (const [year, dates] of Object.entries(expected)) {
      const holidays = getTurkishHolidaysForYear(Number(year));
      expect(byId(holidays, 'tr-ramazan-arefe').date).toBe(dates.ramadanEve);
      expect(byId(holidays, 'tr-kurban-arefe').date).toBe(dates.kurbanEve);
      dates.ramadan.forEach((date, index) => expect(byId(holidays, `tr-ramazan-${index + 1}`).date).toBe(date));
      dates.kurban.forEach((date, index) => expect(byId(holidays, `tr-kurban-${index + 1}`).date).toBe(date));
    }
  });

  it('handles two Ramadan feasts in one Gregorian year without duplicate IDs', () => {
    const holidays = getTurkishHolidaysForYear(2033);
    expect(holidays).toHaveLength(21);
    expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(21);
    expect(holidays.filter((holiday) => holiday.id.startsWith('tr-ramazan-1')).map((holiday) => holiday.date)).toEqual([
      '2033-01-03',
      '2033-12-23',
    ]);
    expect(holidays.filter((holiday) => holiday.halfDay)).toHaveLength(4);
  });

  it('places a feast eve and its full days in the correct calendar years', () => {
    const previousYear = getTurkishHolidaysForYear(2071);
    expect(byId(previousYear, 'tr-kurban-arefe-2072-01-01')).toMatchObject({
      date: '2071-12-31',
      halfDay: true,
    });

    const feastYear = getTurkishHolidaysForYear(2072);
    expect(byId(feastYear, 'tr-kurban-arefe-2072-01-01')).toBeUndefined();
    expect(byId(feastYear, 'tr-kurban-1-2072-01-01').date).toBe('2072-01-01');
  });
});

describe('Turkey in the country registry', () => {
  it('is supported with TRY and no regional holiday list', () => {
    expect(isCountrySupported('TR')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual([
      'NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR',
    ]);
    const config = getCountryConfig('TR');
    expect(config.currency).toBe('TRY');
    expect(config.defaultLocale).toBe('tr-TR');
    expect(config.firstDayOfWeek).toBe(1);
    expect(getRegionsForCountry('TR')).toEqual([]);
    expect(getRegionalHolidaysForYear('TR', 2026)).toEqual([]);
    expect(getHolidaysForYear('TR', 2026)).toHaveLength(17);
  });

  it('produces the same dates regardless of interface language', () => {
    const reference = getHolidaysForYear('TR', 2026, { language: 'nl' });
    for (const language of ['en', 'fr', 'de', 'es']) {
      const localized = getHolidaysForYear('TR', 2026, { language });
      expect(localized.map((holiday) => holiday.date), language).toEqual(reference.map((holiday) => holiday.date));
    }
  });
});
