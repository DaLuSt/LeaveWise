import { describe, it, expect } from 'vitest';
import { getGregorianDatesForIslamicDate } from '../../src/engine/islamic-calendar.js';

describe('Islamic calendar date conversion', () => {
  it('matches the official Diyanet feast starts for 2024–2028', () => {
    const expected = {
      2024: { ramadan: '2024-04-10', sacrifice: '2024-06-16' },
      2025: { ramadan: '2025-03-30', sacrifice: '2025-06-06' },
      2026: { ramadan: '2026-03-20', sacrifice: '2026-05-27' },
      2027: { ramadan: '2027-03-09', sacrifice: '2027-05-16' },
      2028: { ramadan: '2028-02-26', sacrifice: '2028-05-05' },
    };
    for (const [year, dates] of Object.entries(expected)) {
      expect(getGregorianDatesForIslamicDate(Number(year), 10, 1)).toEqual([dates.ramadan]);
      expect(getGregorianDatesForIslamicDate(Number(year), 12, 10)).toEqual([dates.sacrifice]);
    }
  });

  it('returns every occurrence when two feasts fall in one Gregorian year', () => {
    expect(getGregorianDatesForIslamicDate(2033, 10, 1)).toEqual(['2033-01-03', '2033-12-23']);
    expect(getGregorianDatesForIslamicDate(2072, 12, 10)).toEqual(['2072-01-01', '2072-12-20']);
  });
});
