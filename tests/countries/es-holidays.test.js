import { describe, it, expect } from 'vitest';
import { getSpanishHolidaysForYear } from '../../src/countries/es/holidays.js';
import { esRegions } from '../../src/countries/es/regions.js';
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

describe('Spanish national holidays 2025 (no region selected)', () => {
  const holidays = getSpanishHolidaysForYear(2025);

  it('contains 10 national holidays with a valid schema', () => {
    expect(holidays).toHaveLength(10);
    expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(10);
    for (const holiday of holidays) {
      expect(validateHoliday(holiday)).toBe(true);
      expect(holiday.countryCode).toBe('ES');
      expect(holiday.official).toBe(true);
      expect(holiday.regions).toEqual(['*']);
    }
  });

  it('computes fixed and movable dates', () => {
    expect(byId(holidays, 'es-ano-nuevo').date).toBe('2025-01-01');
    expect(byId(holidays, 'es-reyes').date).toBe('2025-01-06');
    expect(byId(holidays, 'es-viernes-santo').date).toBe('2025-04-18');
    expect(byId(holidays, 'es-trabajo').date).toBe('2025-05-01');
    expect(byId(holidays, 'es-asuncion').date).toBe('2025-08-15');
    expect(byId(holidays, 'es-fiesta-nacional').date).toBe('2025-10-12');
    expect(byId(holidays, 'es-todos-santos').date).toBe('2025-11-01');
    expect(byId(holidays, 'es-constitucion').date).toBe('2025-12-06');
    expect(byId(holidays, 'es-inmaculada').date).toBe('2025-12-08');
    expect(byId(holidays, 'es-navidad').date).toBe('2025-12-25');
  });

  it('adds no regional holidays without a valid region', () => {
    expect(byId(holidays, 'es-andalucia')).toBeUndefined();
    expect(getSpanishHolidaysForYear(2025, { region: 'XX' })).toHaveLength(10);
  });
});

describe('movable Good Friday in other years', () => {
  it('computes 2024 and 2026 dates', () => {
    expect(byId(getSpanishHolidaysForYear(2024), 'es-viernes-santo').date).toBe('2024-03-29');
    expect(byId(getSpanishHolidaysForYear(2026), 'es-viernes-santo').date).toBe('2026-04-03');
  });
});

describe('autonomous community days', () => {
  const expected = {
    AN: [['es-andalucia', '2025-02-28']],
    AR: [['es-san-jorge', '2025-04-23']],
    AS: [['es-asturias', '2025-09-08']],
    IB: [['es-baleares', '2025-03-01']],
    CN: [['es-canarias', '2025-05-30']],
    CB: [['es-cantabria', '2025-07-28']],
    CL: [['es-castilla-leon', '2025-04-23']],
    CT: [['es-diada', '2025-09-11'], ['es-sant-esteve', '2025-12-26']],
    EX: [['es-extremadura', '2025-09-08']],
    GA: [['es-galicia', '2025-07-25']],
    MD: [['es-madrid', '2025-05-02']],
    MC: [['es-murcia', '2025-06-09']],
    NV: [['es-navarra', '2025-12-03']],
    RV: [['es-rioja', '2025-06-09']],
    VC: [['es-valencia', '2025-10-09']],
    CE: [['es-ceuta', '2025-09-02']],
    ML: [['es-melilla', '2025-09-17']],
  };

  for (const [region, days] of Object.entries(expected)) {
    it(`adds the statutory community day for ${region}`, () => {
      const holidays = getSpanishHolidaysForYear(2025, { region });
      expect(holidays).toHaveLength(10 + days.length);
      for (const [id, date] of days) {
        const holiday = byId(holidays, id);
        expect(holiday.date, id).toBe(date);
        expect(holiday.category).toBe('REGIONAL');
        expect(holiday.regions).toEqual([region]);
        expect(validateHoliday(holiday)).toBe(true);
      }
    });
  }

  it('adds no fixed community day for Castilla-La Mancha and País Vasco', () => {
    expect(getSpanishHolidaysForYear(2025, { region: 'CM' })).toHaveLength(10);
    expect(getSpanishHolidaysForYear(2025, { region: 'PV' })).toHaveLength(10);
  });
});

describe('Spain in the country registry', () => {
  it('is supported next to NL, BE, DE, FR and GB', () => {
    expect(isCountrySupported('ES')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual(['NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR']);
    expect(() => getHolidaysForYear('XX', 2025)).toThrow(/Unsupported country/);
  });

  it('returns the ES configuration and the 19 regions', () => {
    const config = getCountryConfig('ES');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('es-ES');
    expect(config.holidaysSource).toBe('https://www.boe.es/');
    expect(esRegions).toHaveLength(19);
    expect(getRegionsForCountry('ES')).toHaveLength(19);
  });

  it('applies region and overrides through the holiday engine', () => {
    const holidays = resolveHolidaysForYear('ES', 2025, {
      region: 'CT',
      holidayOverrides: { 'es-diada': { nonWorking: false } },
    });
    expect(byId(holidays, 'es-diada').isNonWorking).toBe(false);
    expect(byId(holidays, 'es-navidad').isNonWorking).toBe(true);
  });

  it('produces the same dates regardless of interface language', () => {
    const reference = getHolidaysForYear('ES', 2025, { language: 'nl', region: 'CT' });
    for (const language of ['en', 'fr', 'de', 'es']) {
      const localized = getHolidaysForYear('ES', 2025, { language, region: 'CT' });
      expect(localized.map((holiday) => holiday.date), language).toEqual(reference.map((holiday) => holiday.date));
    }
  });
});
