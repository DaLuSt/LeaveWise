import { describe, it, expect } from 'vitest';
import { getSlovakHolidaysForYear } from '../../src/countries/sk/holidays.js';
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

describe('Slovak national holidays (SK)', () => {
  it('returns 16 official dates for 2024–2026 with a valid schema', () => {
    for (const year of [2024, 2025, 2026]) {
      const holidays = getSlovakHolidaysForYear(year);
      expect(holidays).toHaveLength(16);
      expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(16);
      for (const holiday of holidays) {
        expect(validateHoliday(holiday)).toBe(true);
        expect(holiday.countryCode).toBe('SK');
        expect(holiday.official).toBe(true);
        expect(holiday.regions).toEqual(['*']);
      }
      const dates = holidays.map((holiday) => holiday.date);
      expect(dates).toEqual([...dates].sort());
      expect(holidays.some((holiday) => holiday.date === `${year}-07-06`)).toBe(false);
    }
  });

  it('uses Western Easter for Good Friday and Easter Monday', () => {
    const holidays2024 = getSlovakHolidaysForYear(2024);
    expect(byId(holidays2024, 'sk-goede-vrijdag').date).toBe('2024-03-29');
    expect(byId(holidays2024, 'sk-paasmaandag').date).toBe('2024-04-01');
    const holidays2025 = getSlovakHolidaysForYear(2025);
    expect(byId(holidays2025, 'sk-goede-vrijdag').date).toBe('2025-04-18');
    expect(byId(holidays2025, 'sk-paasmaandag').date).toBe('2025-04-21');
    const holidays2026 = getSlovakHolidaysForYear(2026);
    expect(byId(holidays2026, 'sk-goede-vrijdag').date).toBe('2026-04-03');
    expect(byId(holidays2026, 'sk-paasmaandag').date).toBe('2026-04-06');
  });

  it('uses the fixed national dates, including 28 October but not 6 July', () => {
    const holidays = getSlovakHolidaysForYear(2026);
    expect(byId(holidays, 'sk-nieuwjaarsdag').date).toBe('2026-01-01');
    expect(byId(holidays, 'sk-driekoningen').date).toBe('2026-01-06');
    expect(byId(holidays, 'sk-arbeid').date).toBe('2026-05-01');
    expect(byId(holidays, 'sk-overwinning').date).toBe('2026-05-08');
    expect(byId(holidays, 'sk-cyrillus').date).toBe('2026-07-05');
    expect(byId(holidays, 'sk-snp').date).toBe('2026-08-29');
    expect(byId(holidays, 'sk-grondwet').date).toBe('2026-09-01');
    expect(byId(holidays, 'sk-olv-zeven-smarten').date).toBe('2026-09-15');
    expect(byId(holidays, 'sk-tsjecho-slowakije').date).toBe('2026-10-28');
    expect(byId(holidays, 'sk-allerheiligen').date).toBe('2026-11-01');
    expect(byId(holidays, 'sk-vrijheid-democratie').date).toBe('2026-11-17');
    expect(byId(holidays, 'sk-kerstavond').date).toBe('2026-12-24');
    expect(byId(holidays, 'sk-eerste-kerstdag').date).toBe('2026-12-25');
    expect(byId(holidays, 'sk-tweede-kerstdag').date).toBe('2026-12-26');
  });

  it('models the changing non-working status in 2024, 2025 and 2026', () => {
    const holidays2024 = getSlovakHolidaysForYear(2024);
    expect(nonWorkingCount(holidays2024)).toBe(14);
    expect(byId(holidays2024, 'sk-grondwet').isNonWorking).toBe(false);
    expect(byId(holidays2024, 'sk-tsjecho-slowakije').isNonWorking).toBe(false);
    expect(byId(holidays2024, 'sk-vrijheid-democratie').isNonWorking).toBe(true);

    const holidays2025 = getSlovakHolidaysForYear(2025);
    expect(nonWorkingCount(holidays2025)).toBe(13);
    expect(byId(holidays2025, 'sk-vrijheid-democratie').isNonWorking).toBe(false);
    expect(byId(holidays2025, 'sk-overwinning').isNonWorking).toBe(true);
    expect(byId(holidays2025, 'sk-olv-zeven-smarten').isNonWorking).toBe(true);

    const holidays2026 = getSlovakHolidaysForYear(2026);
    expect(nonWorkingCount(holidays2026)).toBe(11);
    expect(byId(holidays2026, 'sk-overwinning').isNonWorking).toBe(false);
    expect(byId(holidays2026, 'sk-olv-zeven-smarten').isNonWorking).toBe(false);
    expect(byId(holidays2026, 'sk-overwinning').source).toContain('zmeny-pracovneho-prava');
    for (const id of ['sk-grondwet', 'sk-tsjecho-slowakije', 'sk-vrijheid-democratie']) {
      expect(byId(holidays2026, id).official).toBe(true);
      expect(byId(holidays2026, id).isNonWorking).toBe(false);
    }
  });

  it('restores 8 May and 15 September as non-working days after 2026', () => {
    const holidays = getSlovakHolidaysForYear(2027);
    expect(byId(holidays, 'sk-overwinning').isNonWorking).toBe(true);
    expect(byId(holidays, 'sk-olv-zeven-smarten').isNonWorking).toBe(true);
  });
});

describe('Slovakia in the country registry', () => {
  it('is supported with EUR and no regional holiday list', () => {
    expect(isCountrySupported('SK')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual([
      'NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR',
    ]);
    const config = getCountryConfig('SK');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('sk-SK');
    expect(config.firstDayOfWeek).toBe(1);
    expect(getRegionsForCountry('SK')).toEqual([]);
    expect(getRegionalHolidaysForYear('SK', 2026)).toEqual([]);
    expect(getHolidaysForYear('SK', 2026)).toHaveLength(16);
  });

  it('allows user overrides of the temporary 2026 working days', () => {
    const holidays = resolveHolidaysForYear('SK', 2026, {
      holidayOverrides: { 'sk-overwinning': { nonWorking: true } },
    });
    expect(byId(holidays, 'sk-overwinning').isNonWorking).toBe(true);
    expect(byId(holidays, 'sk-grondwet').isNonWorking).toBe(false);
  });

  it('produces the same dates regardless of interface language', () => {
    const reference = getHolidaysForYear('SK', 2026, { language: 'nl' });
    for (const language of ['en', 'fr', 'de', 'es']) {
      const localized = getHolidaysForYear('SK', 2026, { language });
      expect(localized.map((holiday) => holiday.date), language).toEqual(reference.map((holiday) => holiday.date));
    }
  });
});
