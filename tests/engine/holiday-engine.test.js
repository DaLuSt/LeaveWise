import { describe, it, expect } from 'vitest';
import {
  resolveHolidaysForYear,
  resolveHolidaysForRange,
  indexHolidaysByDate,
  isNonWorkingHoliday,
  isPublicHoliday,
} from '../../src/engine/holiday-engine.js';

const byId = (holidays, id) => holidays.find((holiday) => holiday.id === id);

describe('holiday-engine', () => {
  it('resolves holidays for a year with defaults', () => {
    const holidays = resolveHolidaysForYear('NL', 2025, {});
    expect(holidays).toHaveLength(11);
    expect(byId(holidays, 'nl-hemelvaartsdag').isNonWorking).toBe(true);
    expect(byId(holidays, 'nl-goede-vrijdag').isNonWorking).toBe(false);
  });

  it('applies per-holiday user overrides', () => {
    const settings = { holidayOverrides: { 'nl-goede-vrijdag': { nonWorking: true } } };
    const holidays = resolveHolidaysForYear('NL', 2025, settings);
    expect(byId(holidays, 'nl-goede-vrijdag').isNonWorking).toBe(true);

    const reversed = resolveHolidaysForYear('NL', 2025, {
      holidayOverrides: { 'nl-nieuwjaarsdag': { nonWorking: false } },
    });
    expect(byId(reversed, 'nl-nieuwjaarsdag').isNonWorking).toBe(false);
  });

  it('applies the Liberation Day policy per year', () => {
    const never = resolveHolidaysForYear('NL', 2025, { liberationDayPolicy: { type: 'NEVER' } });
    expect(byId(never, 'nl-bevrijdingsdag').isNonWorking).toBe(false);
    const yearly = resolveHolidaysForYear('NL', 2026, { liberationDayPolicy: { type: 'EVERY_YEAR' } });
    expect(byId(yearly, 'nl-bevrijdingsdag').isNonWorking).toBe(true);
  });

  it('includes regional holidays only when individually enabled', () => {
    const base = resolveHolidaysForYear('NL', 2025, { region: 'NB' });
    expect(byId(base, 'nl-carnavalsdinsdag')).toBeUndefined();

    const enabled = resolveHolidaysForYear('NL', 2025, {
      region: 'NB',
      regionalHolidays: { 'nl-carnavalsdinsdag': true },
    });
    const carnival = byId(enabled, 'nl-carnavalsdinsdag');
    expect(carnival).toBeDefined();
    expect(carnival.date).toBe('2025-03-04');
    expect(carnival.isNonWorking).toBe(false);

    // Individual selection works without a selected region and does not
    // depend on the region a user lives in.
    const withoutRegion = resolveHolidaysForYear('NL', 2025, {
      regionalHolidays: { 'nl-carnavalsdinsdag': true },
    });
    expect(byId(withoutRegion, 'nl-carnavalsdinsdag')).toBeDefined();

    const otherRegion = resolveHolidaysForYear('NL', 2025, {
      region: 'GE',
      regionalHolidays: { 'nl-carnavalsdinsdag': true },
    });
    expect(byId(otherRegion, 'nl-carnavalsdinsdag')).toBeDefined();
  });

  it('enables individual regional holidays without a selected region', () => {
    const holidays = resolveHolidaysForYear('DE', 2025, {
      regionalHolidays: { 'de-driekoningen': true },
    });
    const dreikoningen = byId(holidays, 'de-driekoningen');
    expect(dreikoningen).toBeDefined();
    expect(dreikoningen.date).toBe('2025-01-06');
    expect(dreikoningen.isNonWorking).toBe(true);
    // Other regional holidays stay off.
    expect(byId(holidays, 'de-fronleichnam')).toBeUndefined();
  });

  it('does not duplicate a regional holiday already provided via region', () => {
    const holidays = resolveHolidaysForYear('DE', 2025, {
      region: 'BY',
      regionalHolidays: { 'de-driekoningen': true },
    });
    expect(holidays.filter((holiday) => holiday.id === 'de-driekoningen')).toHaveLength(1);
  });

  it('includes custom holidays only in their own year', () => {
    const settings = {
      customHolidays: [
        { id: 'custom-1', date: '2025-06-14', name: 'Bedrouwdag', isNonWorking: true },
        { id: 'custom-2', date: '2026-01-02', name: 'Andere dag', isNonWorking: false },
      ],
    };
    const holidays2025 = resolveHolidaysForYear('NL', 2025, settings);
    expect(byId(holidays2025, 'custom-1')).toBeDefined();
    expect(byId(holidays2025, 'custom-1').isNonWorking).toBe(true);
    expect(byId(holidays2025, 'custom-2')).toBeUndefined();
  });

  it('resolves ranges crossing year boundaries', () => {
    const holidays = resolveHolidaysForRange('NL', '2025-12-20', '2026-01-10', {});
    expect(byId(holidays, 'nl-eerste-kerstdag').date).toBe('2025-12-25');
    expect(holidays.some((holiday) => holiday.id === 'nl-nieuwjaarsdag' && holiday.date === '2026-01-01')).toBe(true);
  });

  it('indexes holidays by date and answers queries', () => {
    const holidays = resolveHolidaysForYear('NL', 2025, {});
    const byDate = indexHolidaysByDate(holidays);
    expect(isPublicHoliday('2025-05-29', byDate)).toBe(true);
    expect(isPublicHoliday('2025-05-30', byDate)).toBe(false);
    expect(isNonWorkingHoliday('2025-05-29', byDate)).toBe(true);
    expect(isNonWorkingHoliday('2025-04-18', byDate)).toBe(false); // Good Friday default: working day
  });

  it('never contains country-specific rules in the engine itself', () => {
    // The engine resolves any registered country through the registry; an
    // unsupported country raises instead of returning invented data.
    expect(() => resolveHolidaysForYear('XX', 2025, {})).toThrow(/Unsupported country/);
  });
});

describe('employer-specific days (issue #4)', () => {
  it('resolves employer days with the EMPLOYER category', () => {
    const holidays = resolveHolidaysForYear('NL', 2025, {
      employerHolidays: [{ id: 'emp1', date: '2025-03-14', name: 'Bedags', isNonWorking: true }],
    });
    const employer = holidays.find((holiday) => holiday.id === 'emp1');
    expect(employer).toBeDefined();
    expect(employer.category).toBe('EMPLOYER');
    expect(employer.isNonWorking).toBe(true);
    expect(employer.official).toBe(false);
  });

  it('ignores employer days outside the requested year', () => {
    const holidays = resolveHolidaysForYear('NL', 2025, {
      employerHolidays: [{ id: 'emp1', date: '2026-03-14', name: 'Bedags', isNonWorking: true }],
    });
    expect(holidays.some((holiday) => holiday.id === 'emp1')).toBe(false);
  });

  it('marks employer days as non-working in the date index', () => {
    const holidays = resolveHolidaysForYear('NL', 2025, {
      employerHolidays: [{ id: 'emp1', date: '2025-03-14', name: 'Bedags', isNonWorking: true }],
    });
    const byDate = indexHolidaysByDate(holidays);
    expect(isNonWorkingHoliday('2025-03-14', byDate)).toBe(true);
  });
});
