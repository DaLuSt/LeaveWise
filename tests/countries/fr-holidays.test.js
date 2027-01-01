import { describe, it, expect } from 'vitest';
import { getFrenchHolidays } from '../../src/countries/fr/holidays.js';
import { frRegions } from '../../src/countries/fr/regions.js';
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

describe('French national holidays 2025', () => {
  const holidays = getFrenchHolidays(2025);

  it('contains 11 national holidays with a valid schema', () => {
    expect(holidays).toHaveLength(11);
    expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(11);
    for (const holiday of holidays) {
      expect(validateHoliday(holiday)).toBe(true);
      expect(holiday.countryCode).toBe('FR');
      expect(holiday.official).toBe(true);
    }
  });

  it('computes fixed and movable dates', () => {
    expect(byId(holidays, 'fr-nieuwjaarsdag').date).toBe('2025-01-01');
    expect(byId(holidays, 'fr-paasmaandag').date).toBe('2025-04-21');
    expect(byId(holidays, 'fr-arbeid').date).toBe('2025-05-01');
    expect(byId(holidays, 'fr-victoire-1945').date).toBe('2025-05-08');
    expect(byId(holidays, 'fr-hemelvaartsdag').date).toBe('2025-05-29');
    expect(byId(holidays, 'fr-pinkstermaandag').date).toBe('2025-06-09');
    expect(byId(holidays, 'fr-nationale-feestdag').date).toBe('2025-07-14');
    expect(byId(holidays, 'fr-assomption').date).toBe('2025-08-15');
    expect(byId(holidays, 'fr-toussaint').date).toBe('2025-11-01');
    expect(byId(holidays, 'fr-wapenstilstand').date).toBe('2025-11-11');
    expect(byId(holidays, 'fr-kerstmis').date).toBe('2025-12-25');
  });

  it('adds no regional holidays without ALS selected', () => {
    expect(byId(holidays, 'fr-goede-vrijdag')).toBeUndefined();
    expect(byId(holidays, 'fr-saint-etienne')).toBeUndefined();
  });
});

describe('Alsace-Moselle regional holidays', () => {
  it('adds Good Friday and Saint-Étienne when ALS is selected', () => {
    const holidays = getFrenchHolidays(2025, { region: 'ALS' });
    expect(holidays).toHaveLength(13); // 11 national + 2 regional
    expect(byId(holidays, 'fr-goede-vrijdag').date).toBe('2025-04-18');
    expect(byId(holidays, 'fr-saint-etienne').date).toBe('2025-12-26');
  });

  it('ignores unknown regions', () => {
    expect(getFrenchHolidays(2025, { region: 'XX' })).toHaveLength(11);
  });
});

describe('movable dates in another year', () => {
  it('computes 2026 dates', () => {
    const holidays = getFrenchHolidays(2026);
    expect(byId(holidays, 'fr-paasmaandag').date).toBe('2026-04-06');
    expect(byId(holidays, 'fr-hemelvaartsdag').date).toBe('2026-05-14');
    expect(byId(holidays, 'fr-pinkstermaandag').date).toBe('2026-05-25');
  });
});

describe('France in the country registry', () => {
  it('is supported next to NL, BE and DE', () => {
    expect(isCountrySupported('FR')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual(['NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR']);
    expect(() => getHolidaysForYear('XX', 2025)).toThrow(/Unsupported country/);
  });

  it('returns the FR configuration and the ALS region', () => {
    const config = getCountryConfig('FR');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('fr-FR');
    expect(frRegions).toHaveLength(1);
    expect(getRegionsForCountry('FR')).toHaveLength(1);
  });

  it('applies region and overrides through the holiday engine', () => {
    const holidays = resolveHolidaysForYear('FR', 2025, {
      region: 'ALS',
      holidayOverrides: { 'fr-goede-vrijdag': { nonWorking: false } },
    });
    expect(byId(holidays, 'fr-goede-vrijdag').isNonWorking).toBe(false);
    expect(byId(holidays, 'fr-kerstmis').isNonWorking).toBe(true);
  });

  it('produces the same dates regardless of interface language', () => {
    const dutch = getHolidaysForYear('FR', 2025, { language: 'nl', region: 'ALS' });
    const english = getHolidaysForYear('FR', 2025, { language: 'en', region: 'ALS' });
    expect(english.map((holiday) => holiday.date)).toEqual(dutch.map((holiday) => holiday.date));
  });
});
