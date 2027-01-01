import { describe, it, expect } from 'vitest';
import { getDutchHolidays } from '../../src/countries/nl/holidays.js';
import { getKingsDayDate, isLiberationDayOff, LiberationPolicyType } from '../../src/countries/nl/rules.js';
import { getDutchRegionHolidays, nlRegions } from '../../src/countries/nl/regions.js';
import { validateHoliday } from '../../src/countries/shared/holiday-schema.js';
import {
  isCountrySupported,
  listSupportedCountries,
  getHolidaysForYear,
  getCountryConfig,
  getRegionsForCountry,
  getRegionHolidaysForYear,
} from '../../src/countries/registry.js';
import { getWeekday } from '../../src/engine/date-utils.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('Dutch holidays 2025', () => {
  const holidays = getDutchHolidays(2025);

  it('contains all eleven supported holidays with unique ids', () => {
    expect(holidays).toHaveLength(11);
    expect(new Set(holidays.map((holiday) => holiday.id)).size).toBe(11);
    for (const holiday of holidays) {
      expect(validateHoliday(holiday)).toBe(true);
      expect(holiday.countryCode).toBe('NL');
      expect(holiday.year).toBe(2025);
    }
  });

  it('computes fixed and movable dates', () => {
    expect(byId(holidays, 'nl-nieuwjaarsdag').date).toBe('2025-01-01');
    expect(byId(holidays, 'nl-goede-vrijdag').date).toBe('2025-04-18');
    expect(byId(holidays, 'nl-eerste-paasdag').date).toBe('2025-04-20');
    expect(byId(holidays, 'nl-tweede-paasdag').date).toBe('2025-04-21');
    expect(byId(holidays, 'nl-hemelvaartsdag').date).toBe('2025-05-29');
    expect(byId(holidays, 'nl-eerste-pinksterdag').date).toBe('2025-06-08');
    expect(byId(holidays, 'nl-tweede-pinksterdag').date).toBe('2025-06-09');
    expect(byId(holidays, 'nl-bevrijdingsdag').date).toBe('2025-05-05');
    expect(byId(holidays, 'nl-eerste-kerstdag').date).toBe('2025-12-25');
    expect(byId(holidays, 'nl-tweede-kerstdag').date).toBe('2025-12-26');
  });

  it('moves King\'s Day to Saturday when 27 April is a Sunday', () => {
    // 27 April 2025 is a Sunday -> celebrated on Saturday 26 April.
    expect(getWeekday('2025-04-27')).toBe(0);
    expect(byId(holidays, 'nl-koningsdag').date).toBe('2025-04-26');
  });

  it('keeps King\'s Day on 27 April on other weekdays', () => {
    expect(getKingsDayDate(2026)).toBe('2026-04-27'); // Monday
    expect(getKingsDayDate(2024)).toBe('2024-04-27'); // Saturday: no adjustment
    expect(getKingsDayDate(2025)).toBe('2025-04-26');
  });

  it('does not automatically treat Good Friday as a day off', () => {
    const goodFriday = byId(holidays, 'nl-goede-vrijdag');
    expect(goodFriday.official).toBe(false);
    expect(goodFriday.defaultNonWorking).toBe(false);
    expect(goodFriday.isNonWorking).toBe(false);
  });

  it('marks officially recognized holidays', () => {
    expect(byId(holidays, 'nl-nieuwjaarsdag').official).toBe(true);
    expect(byId(holidays, 'nl-eerste-paasdag').official).toBe(true);
    expect(byId(holidays, 'nl-tweede-kerstdag').official).toBe(true);
  });

  it('keeps holidays that fall on weekends in the list', () => {
    // Eerste Paasdag is always a Sunday.
    expect(getWeekday(byId(holidays, 'nl-eerste-paasdag').date)).toBe(0);
    expect(byId(holidays, 'nl-eerste-paasdag')).toBeDefined();
  });
});

describe('Liberation Day policy', () => {
  it('supports every year', () => {
    expect(isLiberationDayOff({ type: LiberationPolicyType.EVERY_YEAR }, 2025)).toBe(true);
    expect(isLiberationDayOff({ type: LiberationPolicyType.EVERY_YEAR }, 2026)).toBe(true);
  });

  it('supports never', () => {
    expect(isLiberationDayOff({ type: LiberationPolicyType.NEVER }, 2025)).toBe(false);
  });

  it('supports five-year intervals with an anchor year', () => {
    const policy = { type: LiberationPolicyType.EVERY_FIVE_YEARS, anchorYear: 2020 };
    expect(isLiberationDayOff(policy, 2020)).toBe(true);
    expect(isLiberationDayOff(policy, 2025)).toBe(true);
    expect(isLiberationDayOff(policy, 2030)).toBe(true);
    expect(isLiberationDayOff(policy, 2026)).toBe(false);
  });

  it('supports specified years', () => {
    const policy = { type: LiberationPolicyType.SPECIFIED_YEARS, years: [2025, 2026] };
    expect(isLiberationDayOff(policy, 2025)).toBe(true);
    expect(isLiberationDayOff(policy, 2026)).toBe(true);
    expect(isLiberationDayOff(policy, 2027)).toBe(false);
  });

  it('applies the default policy in the holiday list', () => {
    // Default: lustrum years anchored at 2020 -> 2025 is a day off, 2026 is not.
    expect(byId(getDutchHolidays(2025), 'nl-bevrijdingsdag').isNonWorking).toBe(true);
    expect(byId(getDutchHolidays(2026), 'nl-bevrijdingsdag').isNonWorking).toBe(false);
    const never = getDutchHolidays(2025, { liberationDayPolicy: { type: 'NEVER' } });
    expect(byId(never, 'nl-bevrijdingsdag').isNonWorking).toBe(false);
    const yearly = getDutchHolidays(2026, { liberationDayPolicy: { type: 'EVERY_YEAR' } });
    expect(byId(yearly, 'nl-bevrijdingsdag').isNonWorking).toBe(true);
  });
});

describe('regional holidays', () => {
  it('offers twelve Dutch provinces', () => {
    expect(nlRegions).toHaveLength(12);
  });

  it('provides Carnival Tuesday only for carnival regions', () => {
    const nb = getDutchRegionHolidays(2025, 'NB');
    expect(nb).toHaveLength(1);
    expect(nb[0].date).toBe('2025-03-04');
    expect(nb[0].official).toBe(false);
    expect(nb[0].category).toBe('REGIONAL');
    expect(getDutchRegionHolidays(2025, 'LI')).toHaveLength(1);
    expect(getDutchRegionHolidays(2025, 'GE')).toHaveLength(0);
  });
});

describe('country registry', () => {
  it('supports only implemented countries', () => {
    expect(isCountrySupported('NL')).toBe(true);
    expect(isCountrySupported('BE')).toBe(true);
    expect(isCountrySupported('DE')).toBe(true);
    expect(isCountrySupported('FR')).toBe(true);
    expect(listSupportedCountries().map((country) => country.countryCode)).toEqual(['NL', 'BE', 'DE', 'FR', 'GB', 'ES', 'AT', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GR', 'HU', 'IE', 'IS', 'IT', 'LV', 'LT', 'LU', 'MT', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'SE', 'CH', 'LI', 'TR']);
    expect(() => getCountryConfig('XX')).toThrow(/Unsupported country/);
    expect(isCountrySupported('GB')).toBe(true);
    expect(() => getHolidaysForYear('XX', 2025)).toThrow(/Unsupported country/);
  });

  it('returns the NL configuration and regions', () => {
    const config = getCountryConfig('NL');
    expect(config.currency).toBe('EUR');
    expect(config.defaultLocale).toBe('nl-NL');
    expect(config.firstDayOfWeek).toBe(1);
    expect(config.defaultWorkingDays).toEqual([1, 2, 3, 4, 5]);
    expect(getRegionsForCountry('NL')).toHaveLength(12);
    expect(getRegionHolidaysForYear('NL', 'NB', 2025)).toHaveLength(1);
    expect(getRegionHolidaysForYear('NL', '', 2025)).toEqual([]);
  });
});
