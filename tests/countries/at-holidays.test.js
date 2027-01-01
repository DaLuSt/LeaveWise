import { describe, it, expect } from 'vitest';
import { getAustrianHolidaysForYear } from '../../src/countries/at/holidays.js';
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

describe('Austrian national holidays 2025', () => {
  const holidays = getAustrianHolidaysForYear(2025);

  it('contains 13 national holidays with a valid schema, sorted by date', () => {
    expect(holidays).toHaveLength(13);
    expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(13);
    for (const holiday of holidays) {
      expect(validateHoliday(holiday)).toBe(true);
      expect(holiday.countryCode).toBe('AT');
      expect(holiday.official).toBe(true);
      expect(holiday.regions).toEqual(['*']);
    }
    const dates = holidays.map((holiday) => holiday.date);
    expect(dates).toEqual([...dates].sort());
  });

  it('computes fixed and movable dates', () => {
    expect(byId(holidays, 'at-neujahr').date).toBe('2025-01-01');
    expect(byId(holidays, 'at-drei-koenige').date).toBe('2025-01-06');
    expect(byId(holidays, 'at-ostermontag').date).toBe('2025-04-21');
    expect(byId(holidays, 'at-arbeit').date).toBe('2025-05-01');
    expect(byId(holidays, 'at-himmelfahrt').date).toBe('2025-05-29');
    expect(byId(holidays, 'at-pfingstmontag').date).toBe('2025-06-09');
    expect(byId(holidays, 'at-fronleichnam').date).toBe('2025-06-19');
    expect(byId(holidays, 'at-maria-himmelfahrt').date).toBe('2025-08-15');
    expect(byId(holidays, 'at-nationalfeiertag').date).toBe('2025-10-26');
    expect(byId(holidays, 'at-allerheiligen').date).toBe('2025-11-01');
    expect(byId(holidays, 'at-empfaengnis').date).toBe('2025-12-08');
    expect(byId(holidays, 'at-christtag').date).toBe('2025-12-25');
    expect(byId(holidays, 'at-stefanitag').date).toBe('2025-12-26');
  });

  it('has no Good Friday (not a public holiday in Austria)', () => {
    expect(byId(holidays, 'at-goede-vrijdag')).toBeUndefined();
    expect(holidays.some((holiday) => holiday.date === '2025-04-18')).toBe(false);
  });
});

describe('movable dates in other years', () => {
  it('computes 2024 dates', () => {
    const holidays = getAustrianHolidaysForYear(2024);
    expect(byId(holidays, 'at-ostermontag').date).toBe('2024-04-01');
    expect(byId(holidays, 'at-himmelfahrt').date).toBe('2024-05-09');
    expect(byId(holidays, 'at-pfingstmontag').date).toBe('2024-05-20');
    expect(byId(holidays, 'at-fronleichnam').date).toBe('2024-05-30');
  });

  it('computes 2026 dates', () => {
    const holidays = getAustrianHolidaysForYear(2026);
    expect(byId(holidays, 'at-ostermontag').date).toBe('2026-04-06');
    expect(byId(holidays, 'at-himmelfahrt').date).toBe('2026-05-14');
    expect(byId(holidays, 'at-pfingstmontag').date).toBe('2026-05-25');
    expect(byId(holidays, 'at-fronleichnam').date).toBe('2026-06-04');
  });
});

describe('no substitute days at weekend', () => {
  it('keeps the original date without substitutes in 2024-2026', () => {
    for (const year of [2024, 2025, 2026]) {
      const holidays = getAustrianHolidaysForYear(year);
      expect(holidays).toHaveLength(13);
      expect(holidays.some((holiday) => holiday.id.endsWith('-substitut'))).toBe(false);
    }
    // 1 November 2026 is a Sunday: it stays on that date, with no Monday off.
    const holidays2026 = getAustrianHolidaysForYear(2026);
    expect(byId(holidays2026, 'at-allerheiligen').date).toBe('2026-11-01');
  });
});

describe('Austria in the country registry', () => {
  it('is supported next to NL, BE, DE, FR, GB and ES', () => {
    expect(isCountrySupported('AT')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual(['NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR']);
    expect(() => getHolidaysForYear('XX', 2025)).toThrow(/Unsupported country/);
  });

  it('returns the AT configuration and its regions', () => {
    const config = getCountryConfig('AT');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('de-AT');
    expect(config.holidaysSource).toBe('https://www.ris.bka.gv.at/');
    const regions = getRegionsForCountry('AT');
    expect(regions).toHaveLength(9);
    expect(regions.map((region) => region.code)).toEqual(
      expect.arrayContaining(['BG', 'KA', 'NO', 'OO', 'SB', 'STY', 'TI', 'VO', 'WI']),
    );
  });

  it('applies overrides through the holiday engine', () => {
    const holidays = resolveHolidaysForYear('AT', 2025, {
      holidayOverrides: { 'at-fronleichnam': { nonWorking: false } },
    });
    expect(byId(holidays, 'at-fronleichnam').isNonWorking).toBe(false);
    expect(byId(holidays, 'at-christtag').isNonWorking).toBe(true);
  });

  it('produces the same dates regardless of interface language', () => {
    const reference = getHolidaysForYear('AT', 2025, { language: 'nl' });
    for (const language of ['en', 'fr', 'de', 'es']) {
      const localized = getHolidaysForYear('AT', 2025, { language });
      expect(localized.map((holiday) => holiday.date), language).toEqual(reference.map((holiday) => holiday.date));
    }
  });
});
