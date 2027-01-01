import { describe, it, expect } from 'vitest';
import { getSlovenianHolidaysForYear } from '../../src/countries/si/holidays.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getRegionsForCountry,
  getHolidaysForYear,
  getRegionalHolidaysForYear,
} from '../../src/countries/registry.js';
import { resolveHolidaysForYear } from '../../src/engine/holiday-engine.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);
const nonWorkingCount = (holidays) => holidays.filter((holiday) => holiday.isNonWorking).length;

describe('Slovenian national holidays (SI)', () => {
  it('returns all 23 official dates for 2024–2026 with a valid schema', () => {
    for (const year of [2024, 2025, 2026]) {
      const holidays = getSlovenianHolidaysForYear(year);
      expect(holidays).toHaveLength(23);
      expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(23);
      expect(nonWorkingCount(holidays)).toBe(15);
      for (const holiday of holidays) {
        expect(validateHoliday(holiday)).toBe(true);
        expect(holiday.countryCode).toBe('SI');
        expect(holiday.official).toBe(true);
        expect(holiday.regions).toEqual(['*']);
      }
      const dates = holidays.map((holiday) => holiday.date);
      expect(dates).toEqual([...dates].sort());
    }
  });

  it('uses Western Easter and Whit Sunday', () => {
    const holidays2024 = getSlovenianHolidaysForYear(2024);
    expect(byId(holidays2024, 'si-eerste-paasdag').date).toBe('2024-03-31');
    expect(byId(holidays2024, 'si-tweede-paasdag').date).toBe('2024-04-01');
    expect(byId(holidays2024, 'si-eerste-pinksterdag').date).toBe('2024-05-19');

    const holidays2025 = getSlovenianHolidaysForYear(2025);
    expect(byId(holidays2025, 'si-eerste-paasdag').date).toBe('2025-04-20');
    expect(byId(holidays2025, 'si-tweede-paasdag').date).toBe('2025-04-21');
    expect(byId(holidays2025, 'si-eerste-pinksterdag').date).toBe('2025-06-08');

    const holidays2026 = getSlovenianHolidaysForYear(2026);
    expect(byId(holidays2026, 'si-eerste-paasdag').date).toBe('2026-04-05');
    expect(byId(holidays2026, 'si-tweede-paasdag').date).toBe('2026-04-06');
    expect(byId(holidays2026, 'si-eerste-pinksterdag').date).toBe('2026-05-24');
  });

  it('uses the fixed national dates and distinguishes working state holidays', () => {
    const holidays = getSlovenianHolidaysForYear(2026);
    const expected = {
      'si-nieuwjaarsdag': '2026-01-01',
      'si-tweede-januari': '2026-01-02',
      'si-preseren': '2026-02-08',
      'si-opstand': '2026-04-27',
      'si-arbeid': '2026-05-01',
      'si-tweede-mei': '2026-05-02',
      'si-trubar': '2026-06-08',
      'si-staatsheid': '2026-06-25',
      'si-triglav': '2026-08-07',
      'si-olv-hemelvaart': '2026-08-15',
      'si-prekmurje': '2026-08-17',
      'si-primorska': '2026-09-15',
      'si-sport': '2026-09-23',
      'si-soevereiniteit': '2026-10-25',
      'si-reformatiedag': '2026-10-31',
      'si-allerheiligen': '2026-11-01',
      'si-wetenschap': '2026-11-10',
      'si-maister': '2026-11-23',
      'si-kerstmis': '2026-12-25',
      'si-onafhankelijkheid': '2026-12-26',
    };
    for (const [id, date] of Object.entries(expected)) {
      expect(byId(holidays, id).date, id).toBe(date);
    }
    for (const id of ['si-trubar', 'si-triglav', 'si-prekmurje', 'si-primorska', 'si-sport', 'si-soevereiniteit', 'si-wetenschap', 'si-maister']) {
      expect(byId(holidays, id).official).toBe(true);
      expect(byId(holidays, id).isNonWorking).toBe(false);
    }
  });

  it('keeps both entries when Whit Sunday and Primož Trubar Day coincide', () => {
    const holidays = getSlovenianHolidaysForYear(2025);
    expect(byId(holidays, 'si-eerste-pinksterdag').date).toBe('2025-06-08');
    expect(byId(holidays, 'si-eerste-pinksterdag').isNonWorking).toBe(true);
    expect(byId(holidays, 'si-trubar').date).toBe('2025-06-08');
    expect(byId(holidays, 'si-trubar').isNonWorking).toBe(false);
    expect(holidays).toHaveLength(23);
    expect(new Set(holidays.map((holiday) => holiday.date)).size).toBe(22);
  });
});

describe('Slovenia in the country registry', () => {
  it('is supported with EUR and no regional holiday list', () => {
    expect(isCountrySupported('SI')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual([
      'NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR',
    ]);
    const config = getCountryConfig('SI');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('sl-SI');
    expect(config.firstDayOfWeek).toBe(1);
    expect(getRegionsForCountry('SI')).toEqual([]);
    expect(getRegionalHolidaysForYear('SI', 2026)).toEqual([]);
    expect(getHolidaysForYear('SI', 2026)).toHaveLength(23);
  });

  it('allows overrides of working state holidays', () => {
    const holidays = resolveHolidaysForYear('SI', 2026, {
      holidayOverrides: { 'si-trubar': { nonWorking: true } },
    });
    expect(byId(holidays, 'si-trubar').isNonWorking).toBe(true);
    expect(byId(holidays, 'si-nieuwjaarsdag').isNonWorking).toBe(true);
  });

  it('produces the same dates regardless of interface language', () => {
    const reference = getHolidaysForYear('SI', 2026, { language: 'nl' });
    for (const language of ['en', 'fr', 'de', 'es']) {
      const localized = getHolidaysForYear('SI', 2026, { language });
      expect(localized.map((holiday) => holiday.date), language).toEqual(reference.map((holiday) => holiday.date));
    }
  });
});
