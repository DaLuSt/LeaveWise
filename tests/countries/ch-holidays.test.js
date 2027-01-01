import { describe, it, expect } from 'vitest';
import {
  getSwissHolidaysForYear,
  getSwissRegionalHolidays,
  getNaeflerFahrt,
  getGenevaFast,
  getFederalFastMonday,
} from '../../src/countries/ch/holidays.js';
import { chRegions } from '../../src/countries/ch/regions.js';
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

describe('Swiss national and cantonal holidays (CH)', () => {
  it('returns the four nationwide dates without a selected canton', () => {
    for (const year of [2024, 2025, 2026]) {
      const holidays = getSwissHolidaysForYear(year);
      expect(holidays).toHaveLength(4);
      expect(byId(holidays, 'ch-nieuwjaarsdag').date).toBe(`${year}-01-01`);
      expect(byId(holidays, 'ch-bundesfeiertag').date).toBe(`${year}-08-01`);
      expect(byId(holidays, 'ch-eerste-kerstmis').date).toBe(`${year}-12-25`);
      expect(byId(holidays, 'ch-hemelvaartsdag').date).toBe(
        { 2024: '2024-05-09', 2025: '2025-05-29', 2026: '2026-05-14' }[year],
      );
    }
  });

  it('validates every regional entry and every canton for 2024–2027', () => {
    for (const year of [2024, 2025, 2026, 2027]) {
      const regional = getSwissRegionalHolidays(year);
      expect(new Set(regional.map((holiday) => holiday.id)).size).toBe(regional.length);
      for (const holiday of regional) {
        expect(validateHoliday(holiday)).toBe(true);
        expect(holiday.countryCode).toBe('CH');
        expect(holiday.category).toBe('REGIONAL');
      }
      for (const region of chRegions) {
        const holidays = getSwissHolidaysForYear(year, { region: region.code });
        for (const holiday of holidays) {
          expect(validateHoliday(holiday)).toBe(true);
          expect(holiday.countryCode).toBe('CH');
        }
      }
    }
  });

  it('uses the canton-wide lists and excludes local-only days by default', () => {
    const expectedCounts = {
      'CH-AG': 5,
      'CH-AI': 11,
      'CH-AR': 7,
      'CH-BE': 9,
      'CH-BL': 9,
      'CH-BS': 9,
      'CH-FR': 5,
      'CH-GE': 9,
      'CH-GL': 11,
      'CH-GR': 8,
      'CH-JU': 13,
      'CH-LU': 13,
      'CH-NE': 7,
      'CH-NW': 14,
      'CH-OW': 14,
      'CH-SG': 10,
      'CH-SH': 10,
      'CH-SO': 5,
      'CH-SZ': 14,
      'CH-TG': 10,
      'CH-TI': 15,
      'CH-UR': 13,
      'CH-VD': 9,
      'CH-VS': 13,
      'CH-ZG': 13,
      'CH-ZH': 10,
    };
    for (const [region, count] of Object.entries(expectedCounts)) {
      expect(getSwissHolidaysForYear(2026, { region }).length, region).toBe(count);
    }

    const zurich = getSwissHolidaysForYear(2026, { region: 'CH-ZH' });
    expect(byId(zurich, 'ch-2-januari').date).toBe('2026-01-02');
    expect(byId(zurich, 'ch-goede-vrijdag').date).toBe('2026-04-03');
    expect(byId(zurich, 'ch-paasmaandag').date).toBe('2026-04-06');
    expect(byId(zurich, 'ch-arbeid').date).toBe('2026-05-01');
    expect(byId(zurich, 'ch-pinkstermaandag').date).toBe('2026-05-25');
    expect(byId(zurich, 'ch-stephanstag').date).toBe('2026-12-26');

    const ticino = getSwissHolidaysForYear(2026, { region: 'CH-TI' });
    expect(byId(ticino, 'ch-driekoningen').date).toBe('2026-01-06');
    expect(byId(ticino, 'ch-josephstag').date).toBe('2026-03-19');
    expect(byId(ticino, 'ch-sint-pieter-paul').date).toBe('2026-06-29');
    expect(byId(ticino, 'ch-goede-vrijdag')).toBeUndefined();
  });

  it('calculates Christian movable holidays and Corpus Christi', () => {
    const expected = {
      2024: { goodFriday: '2024-03-29', easterMonday: '2024-04-01', whitMonday: '2024-05-20', corpusChristi: '2024-05-30' },
      2025: { goodFriday: '2025-04-18', easterMonday: '2025-04-21', whitMonday: '2025-06-09', corpusChristi: '2025-06-19' },
      2026: { goodFriday: '2026-04-03', easterMonday: '2026-04-06', whitMonday: '2026-05-25', corpusChristi: '2026-06-04' },
    };
    for (const [year, dates] of Object.entries(expected)) {
      const holidays = getSwissRegionalHolidays(Number(year));
      expect(byId(holidays, 'ch-goede-vrijdag').date).toBe(dates.goodFriday);
      expect(byId(holidays, 'ch-paasmaandag').date).toBe(dates.easterMonday);
      expect(byId(holidays, 'ch-pinkstermaandag').date).toBe(dates.whitMonday);
      expect(byId(holidays, 'ch-fronleichnam').date).toBe(dates.corpusChristi);
    }
  });

  it('calculates Näfelser Fahrt, Geneva Fast and Federal Fast Monday', () => {
    const expected = {
      2024: { naefler: '2024-04-04', geneva: '2024-09-05', federal: '2024-09-16' },
      2025: { naefler: '2025-04-03', geneva: '2025-09-11', federal: '2025-09-22' },
      2026: { naefler: '2026-04-09', geneva: '2026-09-10', federal: '2026-09-21' },
      2027: { naefler: '2027-04-01', geneva: '2027-09-09', federal: '2027-09-20' },
    };
    for (const [year, dates] of Object.entries(expected)) {
      expect(getNaeflerFahrt(Number(year))).toBe(dates.naefler);
      expect(getGenevaFast(Number(year))).toBe(dates.geneva);
      expect(getFederalFastMonday(Number(year))).toBe(dates.federal);
    }
  });

  it('applies the conditional Boxing Day and Sunday substitution rules', () => {
    for (const year of [2024, 2027]) {
      const holidays = getSwissRegionalHolidays(year);
      expect(byId(holidays, 'ch-stephanstag-ur-ai-ar').date).toBe(`${year}-12-26`);
    }
    for (const year of [2026, 2028]) {
      expect(byId(getSwissRegionalHolidays(year), 'ch-stephanstag-ur-ai-ar')).toBeUndefined();
    }

    expect(byId(getSwissRegionalHolidays(2023), 'ch-2-januari-zondag').date).toBe('2023-01-02');
    expect(byId(getSwissRegionalHolidays(2024), 'ch-2-januari-zondag')).toBeUndefined();
    expect(byId(getSwissRegionalHolidays(2027), 'ch-2-augustus-ge').date).toBe('2027-08-02');
    expect(byId(getSwissRegionalHolidays(2026), 'ch-2-augustus-ge')).toBeUndefined();
    expect(byId(getSwissRegionalHolidays(2033), 'ch-stephanstag-zondag').date).toBe('2033-12-26');
    expect(byId(getSwissRegionalHolidays(2026), 'ch-stephanstag-zondag')).toBeUndefined();
  });

  it('keeps local exceptions individually selectable', () => {
    const zurich = getSwissHolidaysForYear(2026, { region: 'CH-AG' });
    expect(byId(zurich, 'ch-2-januari-lokaal')).toBeUndefined();

    const regional = getSwissRegionalHolidays(2026);
    const local = byId(regional, 'ch-2-januari-lokaal');
    expect(local.localExceptions).toBe(true);
    expect(local.regions).toEqual(['CH-AG', 'CH-FR', 'CH-SO']);

    const resolved = resolveHolidaysForYear('CH', 2026, {
      region: 'CH-AG',
      regionalHolidays: { 'ch-2-januari-lokaal': true },
    });
    expect(byId(resolved, 'ch-2-januari-lokaal').isNonWorking).toBe(true);
  });
});

describe('Switzerland in the country registry', () => {
  it('is supported with CHF and 26 namespaced cantons', () => {
    expect(isCountrySupported('CH')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual([
      'NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR',
    ]);
    const config = getCountryConfig('CH');
    expect(config.currency).toBe('CHF');
    expect(config.defaultLocale).toBe('de-CH');
    expect(config.firstDayOfWeek).toBe(1);
    expect(getRegionsForCountry('CH')).toHaveLength(26);
    expect(getRegionalHolidaysForYear('CH', 2026)).toHaveLength(30);
    expect(getHolidaysForYear('CH', 2026)).toHaveLength(4);
  });

  it('produces the same dates regardless of interface language', () => {
    const reference = getHolidaysForYear('CH', 2026, { language: 'nl', region: 'CH-ZH' });
    for (const language of ['en', 'fr', 'de', 'es']) {
      const localized = getHolidaysForYear('CH', 2026, { language, region: 'CH-ZH' });
      expect(localized.map((holiday) => holiday.date), language).toEqual(reference.map((holiday) => holiday.date));
    }
  });
});
