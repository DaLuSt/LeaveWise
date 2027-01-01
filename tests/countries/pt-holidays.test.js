import { describe, it, expect } from 'vitest';
import {
  getPortugueseHolidaysForYear,
  getPortugueseRegionalHolidaysForYear,
  getPortugueseRegionHolidays,
} from '../../src/countries/pt/holidays.js';
import { ptMunicipalities } from '../../src/countries/pt/municipalities.js';
import { ptRegions } from '../../src/countries/pt/regions.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getCountryConfig,
  getRegionsForCountry,
  getHolidaysForYear,
  getRegionHolidaysForYear,
} from '../../src/countries/registry.js';
import { resolveHolidaysForYear } from '../../src/engine/holiday-engine.js';
import { isValidISODate } from '../../src/engine/date-utils.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Portuguese national holidays (PT)', () => {
  it('returns the 13 mandatory national holidays for 2026', () => {
    const holidays = getPortugueseHolidaysForYear(2026);
    expect(holidays).toHaveLength(13);
    expect(holidays.map((holiday) => holiday.id)).toEqual([
      'pt-nieuwjaarsdag',
      'pt-goede-vrijdag',
      'pt-eerste-paasdag',
      'pt-vrijheidsdag',
      'pt-arbeid',
      'pt-corpus-christi',
      'pt-dag-van-portugal',
      'pt-olv-hemelvaart',
      'pt-republiekdag',
      'pt-allerheiligen',
      'pt-restauratie-onafhankelijkheid',
      'pt-onbevlekte-ontvangenis',
      'pt-kerstmis',
    ]);
    for (const holiday of holidays) {
      expect(validateHoliday(holiday)).toBe(true);
      expect(holiday.countryCode).toBe('PT');
      expect(holiday.official).toBe(true);
      expect(holiday.regions).toEqual(['*']);
      expect(holiday.isNonWorking).toBe(true);
    }
  });

  it('calculates Good Friday, Easter and Corpus Christi from Western Easter', () => {
    const holidays2026 = getPortugueseHolidaysForYear(2026);
    expect(byId(holidays2026, 'pt-goede-vrijdag').date).toBe('2026-04-03');
    expect(byId(holidays2026, 'pt-eerste-paasdag').date).toBe('2026-04-05');
    expect(byId(holidays2026, 'pt-corpus-christi').date).toBe('2026-06-04');
    expect(byId(holidays2026, 'pt-vrijheidsdag').date).toBe('2026-04-25');
    expect(byId(holidays2026, 'pt-dag-van-portugal').date).toBe('2026-06-10');
    expect(byId(holidays2026, 'pt-kerstmis').date).toBe('2026-12-25');
    expect(byId(holidays2026, 'pt-tweede-paasdag')).toBeUndefined();

    const holidays2024 = getPortugueseHolidaysForYear(2024);
    expect(byId(holidays2024, 'pt-goede-vrijdag').date).toBe('2024-03-29');
    expect(byId(holidays2024, 'pt-eerste-paasdag').date).toBe('2024-03-31');
    expect(byId(holidays2024, 'pt-corpus-christi').date).toBe('2024-05-30');

    const holidays2025 = getPortugueseHolidaysForYear(2025);
    expect(byId(holidays2025, 'pt-goede-vrijdag').date).toBe('2025-04-18');
    expect(byId(holidays2025, 'pt-eerste-paasdag').date).toBe('2025-04-20');
    expect(byId(holidays2025, 'pt-corpus-christi').date).toBe('2025-06-19');
  });

  it('does not invent Easter Monday or automatic weekend substitutes', () => {
    const holidays = getPortugueseHolidaysForYear(2026);
    expect(holidays.some((holiday) => holiday.date === '2026-04-06')).toBe(false);
    expect(holidays.some((holiday) => holiday.date === '2026-04-27')).toBe(false);
  });
});

describe('Portuguese autonomous and optional days', () => {
  it('calculates the Azores Region Day and the Madeira regional days', () => {
    const holidays = getPortugueseRegionalHolidaysForYear(2026);
    expect(byId(holidays, 'pt-acores-dia-regio').date).toBe('2026-05-25');
    expect(byId(holidays, 'pt-madeira-autonomia').date).toBe('2026-04-02');
    expect(byId(holidays, 'pt-madeira-dia-regio').date).toBe('2026-07-01');
    expect(byId(holidays, 'pt-primeira-oitava').date).toBe('2026-12-26');
    expect(byId(holidays, 'pt-carnaval').date).toBe('2026-02-17');
    expect(byId(holidays, 'pt-carnaval').official).toBe(false);
    expect(byId(holidays, 'pt-carnaval').defaultNonWorking).toBe(false);
  });

  it('adds Madeira Autonomy Day only from 2025', () => {
    expect(byId(getPortugueseRegionalHolidaysForYear(2024), 'pt-madeira-autonomia')).toBeUndefined();
    expect(byId(getPortugueseRegionalHolidaysForYear(2025), 'pt-madeira-autonomia').date).toBe('2025-04-02');
  });

  it('resolves autonomous days for a selected region or an island municipality', () => {
    const azores = getPortugueseHolidaysForYear(2026, { region: 'PT-ACORES' });
    expect(azores).toHaveLength(14);
    expect(byId(azores, 'pt-acores-dia-regio').date).toBe('2026-05-25');

    const madeira = getPortugueseHolidaysForYear(2026, { region: 'PT-MADEIRA' });
    expect(madeira).toHaveLength(16);
    expect(byId(madeira, 'pt-madeira-autonomia')).toBeDefined();

    const horta = getPortugueseHolidaysForYear(2026, { region: 'PT-HRT' });
    expect(horta).toHaveLength(15);
    expect(byId(horta, 'pt-municipal-horta')).toBeDefined();
    expect(byId(horta, 'pt-acores-dia-regio')).toBeDefined();
  });
});

describe('Portuguese municipal holidays', () => {
  it('contains one optional rule for each of the 308 municipalities', () => {
    expect(ptMunicipalities).toHaveLength(308);
    expect(ptRegions).toHaveLength(311);
    const holidays = getPortugueseRegionalHolidaysForYear(2026);
    const municipal = holidays.filter((holiday) => holiday.id.startsWith('pt-municipal-'));
    expect(municipal).toHaveLength(308);
    expect(new Set(municipal.map((holiday) => holiday.id)).size).toBe(308);
    for (const holiday of municipal) {
      expect(validateHoliday(holiday)).toBe(true);
      expect(holiday.official).toBe(false);
      expect(holiday.defaultNonWorking).toBe(false);
      expect(holiday.isNonWorking).toBe(false);
      expect(holiday.regions).toHaveLength(1);
    }
  });

  it('produces valid dates for every municipality in 2024, 2025 and 2026', () => {
    for (const year of [2024, 2025, 2026]) {
      const municipal = getPortugueseRegionalHolidaysForYear(year)
        .filter((holiday) => holiday.id.startsWith('pt-municipal-'));
      expect(municipal).toHaveLength(308);
      for (const holiday of municipal) {
        expect(isValidISODate(holiday.date), holiday.id).toBe(true);
        expect(holiday.year).toBe(year);
      }
    }
  });

  it('uses fixed municipal dates and keeps them optional', () => {
    const lisbon = byId(getPortugueseRegionalHolidaysForYear(2026), 'pt-municipal-lisboa');
    expect(lisbon.date).toBe('2026-06-13');
    expect(lisbon.regions).toEqual(['PT-LSB']);
    expect(lisbon.official).toBe(false);
    expect(lisbon.defaultNonWorking).toBe(false);

    const porto = byId(getPortugueseRegionalHolidaysForYear(2026), 'pt-municipal-porto');
    expect(porto.date).toBe('2026-06-24');
    expect(porto.regions).toEqual(['PT-PRT']);
  });

  it('calculates Easter-based municipal dates', () => {
    const holidays = getPortugueseRegionalHolidaysForYear(2026);
    expect(byId(holidays, 'pt-municipal-avis').date).toBe('2026-04-06');
    expect(byId(holidays, 'pt-municipal-alcanena').date).toBe('2026-05-14');
    expect(byId(holidays, 'pt-municipal-matosinhos').date).toBe('2026-05-26');
  });

  it('calculates nth-weekday and last-weekday municipal rules', () => {
    const holidays = getPortugueseRegionalHolidaysForYear(2026);
    expect(byId(holidays, 'pt-municipal-lousada').date).toBe('2026-07-27');
    expect(byId(holidays, 'pt-municipal-alcoutim').date).toBe('2026-09-11');
    expect(byId(holidays, 'pt-municipal-moita').date).toBe('2026-09-15');
    expect(byId(holidays, 'pt-municipal-vieira-do-minho').date).toBe('2026-10-05');
  });

  it('can be enabled individually without making other municipalities non-working', () => {
    const holidays = resolveHolidaysForYear('PT', 2026, {
      regionalHolidays: { 'pt-municipal-lisboa': true },
    });
    expect(byId(holidays, 'pt-municipal-lisboa').isNonWorking).toBe(false);
    expect(byId(holidays, 'pt-municipal-porto')).toBeUndefined();
    expect(byId(holidays, 'pt-nieuwjaarsdag').isNonWorking).toBe(true);
  });
});

describe('Portugal in the country registry', () => {
  it('is supported with the PT configuration and regions', () => {
    expect(isCountrySupported('PT')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual([
      'NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR',
    ]);
    const config = getCountryConfig('PT');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('pt-PT');
    expect(config.firstDayOfWeek).toBe(1);
    expect(getRegionsForCountry('PT')).toHaveLength(311);
    expect(getHolidaysForYear('PT', 2026)).toHaveLength(13);
    expect(getRegionHolidaysForYear('PT', 'PT-LSB', 2026)).toHaveLength(1);
    expect(getPortugueseRegionHolidays(2026, 'PT-UNKNOWN')).toEqual([]);
  });

  it('produces the same dates regardless of interface language', () => {
    const reference = getHolidaysForYear('PT', 2026, { language: 'nl', region: 'PT-LSB' });
    for (const language of ['en', 'fr', 'de', 'es']) {
      const localized = getHolidaysForYear('PT', 2026, { language, region: 'PT-LSB' });
      expect(localized.map((holiday) => holiday.date), language).toEqual(reference.map((holiday) => holiday.date));
    }
  });
});
