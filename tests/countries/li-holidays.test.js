import { describe, it, expect } from 'vitest';
import { getLiechtensteinHolidaysForYear } from '../../src/countries/li/holidays.js';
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

describe('Liechtenstein holidays (LI)', () => {
  it('returns 20 dates for 2024–2026 with a valid schema', () => {
    for (const year of [2024, 2025, 2026]) {
      const holidays = getLiechtensteinHolidaysForYear(year);
      expect(holidays).toHaveLength(20);
      expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(20);
      for (const holiday of holidays) {
        expect(validateHoliday(holiday)).toBe(true);
        expect(holiday.countryCode).toBe('LI');
        expect(holiday.regions).toEqual(['*']);
      }
      const dates = holidays.map((holiday) => holiday.date);
      expect(dates).toEqual([...dates].sort());
    }
  });

  it('distinguishes 13 statutory days, 5 bank holidays and 2 collective-agreement days', () => {
    const holidays = getLiechtensteinHolidaysForYear(2026);
    const statutory = holidays.filter((holiday) => holiday.statutory);
    const bank = holidays.filter((holiday) => holiday.bankHoliday);
    const collective = holidays.filter((holiday) => holiday.collectiveAgreement);
    expect(statutory).toHaveLength(13);
    expect(bank).toHaveLength(5);
    expect(collective).toHaveLength(2);
    for (const holiday of statutory) {
      expect(holiday.official).toBe(true);
      expect(holiday.defaultNonWorking).toBe(true);
    }
    for (const holiday of bank) {
      expect(holiday.official).toBe(false);
      expect(holiday.defaultNonWorking).toBe(false);
    }
    for (const holiday of collective) {
      expect(holiday.official).toBe(true);
      expect(holiday.defaultNonWorking).toBe(false);
    }
    expect(bank.map((holiday) => holiday.id).sort()).toEqual([
      'li-berchtoldstag',
      'li-fasnachtsdienstag',
      'li-goede-vrijdag',
      'li-kerstavond',
      'li-silvester',
    ]);
    expect(collective.map((holiday) => holiday.id).sort()).toEqual(['li-josephstag', 'li-lichtmess']);
  });

  it('uses the fixed dates', () => {
    const holidays = getLiechtensteinHolidaysForYear(2026);
    const expected = {
      'li-nieuwjaarsdag': '2026-01-01',
      'li-berchtoldstag': '2026-01-02',
      'li-driekoningen': '2026-01-06',
      'li-lichtmess': '2026-02-02',
      'li-josephstag': '2026-03-19',
      'li-arbeid': '2026-05-01',
      'li-maria-hemelvaart': '2026-08-15',
      'li-maria-geburt': '2026-09-08',
      'li-allerheiligen': '2026-11-01',
      'li-maria-empfaenger': '2026-12-08',
      'li-kerstavond': '2026-12-24',
      'li-eerste-kerstmis': '2026-12-25',
      'li-tweede-kerstdag': '2026-12-26',
      'li-silvester': '2026-12-31',
    };
    for (const [id, date] of Object.entries(expected)) {
      expect(byId(holidays, id).date, id).toBe(date);
    }
  });

  it('calculates all movable dates from Western Easter', () => {
    const expected = {
      2024: { fasnacht: '2024-02-13', goodFriday: '2024-03-29', easterMonday: '2024-04-01', ascension: '2024-05-09', whitMonday: '2024-05-20', corpus: '2024-05-30' },
      2025: { fasnacht: '2025-03-04', goodFriday: '2025-04-18', easterMonday: '2025-04-21', ascension: '2025-05-29', whitMonday: '2025-06-09', corpus: '2025-06-19' },
      2026: { fasnacht: '2026-02-17', goodFriday: '2026-04-03', easterMonday: '2026-04-06', ascension: '2026-05-14', whitMonday: '2026-05-25', corpus: '2026-06-04' },
      2027: { fasnacht: '2027-02-09', goodFriday: '2027-03-26', easterMonday: '2027-03-29', ascension: '2027-05-06', whitMonday: '2027-05-17', corpus: '2027-05-27' },
    };
    for (const [year, dates] of Object.entries(expected)) {
      const holidays = getLiechtensteinHolidaysForYear(Number(year));
      expect(byId(holidays, 'li-fasnachtsdienstag').date).toBe(dates.fasnacht);
      expect(byId(holidays, 'li-goede-vrijdag').date).toBe(dates.goodFriday);
      expect(byId(holidays, 'li-paasmaandag').date).toBe(dates.easterMonday);
      expect(byId(holidays, 'li-hemelvaartsdag').date).toBe(dates.ascension);
      expect(byId(holidays, 'li-pinkstermaandag').date).toBe(dates.whitMonday);
      expect(byId(holidays, 'li-fronleichnam').date).toBe(dates.corpus);
    }
  });

  it('does not add Easter Sunday, Whit Sunday or automatic substitute days', () => {
    const holidays = getLiechtensteinHolidaysForYear(2026);
    expect(holidays.some((holiday) => holiday.date === '2026-04-05')).toBe(false);
    expect(holidays.some((holiday) => holiday.date === '2026-05-24')).toBe(false);
    expect(holidays).toHaveLength(20);
  });

  it('allows bank and collective-agreement days to be enabled explicitly', () => {
    const holidays = resolveHolidaysForYear('LI', 2026, {
      holidayOverrides: {
        'li-berchtoldstag': { nonWorking: true },
        'li-lichtmess': { nonWorking: true },
      },
    });
    expect(byId(holidays, 'li-berchtoldstag').isNonWorking).toBe(true);
    expect(byId(holidays, 'li-lichtmess').isNonWorking).toBe(true);
    expect(byId(holidays, 'li-nieuwjaarsdag').isNonWorking).toBe(true);
    expect(byId(holidays, 'li-silvester').isNonWorking).toBe(false);
  });
});

describe('Liechtenstein in the country registry', () => {
  it('is supported with CHF and no regional holiday list', () => {
    expect(isCountrySupported('LI')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual([
      'NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR',
    ]);
    const config = getCountryConfig('LI');
    expect(config.currency).toBe('CHF');
    expect(config.defaultLocale).toBe('de-LI');
    expect(config.firstDayOfWeek).toBe(1);
    expect(getRegionsForCountry('LI')).toEqual([]);
    expect(getRegionalHolidaysForYear('LI', 2026)).toEqual([]);
    expect(getHolidaysForYear('LI', 2026)).toHaveLength(20);
  });

  it('produces the same dates regardless of interface language', () => {
    const reference = getHolidaysForYear('LI', 2026, { language: 'nl' });
    for (const language of ['en', 'fr', 'de', 'es']) {
      const localized = getHolidaysForYear('LI', 2026, { language });
      expect(localized.map((holiday) => holiday.date), language).toEqual(reference.map((holiday) => holiday.date));
    }
  });
});
