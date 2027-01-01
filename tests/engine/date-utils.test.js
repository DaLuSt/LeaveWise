import { describe, it, expect } from 'vitest';
import {
  toISODate,
  parseISODate,
  isValidISODate,
  addDays,
  diffInDays,
  compareDates,
  isBefore,
  isAfter,
  getWeekday,
  getISOWeekday,
  getYear,
  getMonth,
  isLeapYear,
  daysInMonth,
  eachDayInRange,
  isWeekend,
  startOfWeek,
  getWeekNumber,
  clampDate,
  getQuarter,
  startOfYear,
  endOfYear,
} from '../../src/engine/date-utils.js';

describe('date-utils', () => {
  it('roundtrips ISO dates', () => {
    const date = parseISODate('2025-04-27');
    expect(toISODate(date)).toBe('2025-04-27');
  });

  it('rejects invalid dates and formats', () => {
    expect(() => parseISODate('2025-02-30')).toThrow();
    expect(() => parseISODate('2025-13-01')).toThrow();
    expect(() => parseISODate('27-04-2025')).toThrow();
    expect(() => parseISODate('foo')).toThrow();
    expect(isValidISODate('2024-02-29')).toBe(true);
    expect(isValidISODate('2025-02-29')).toBe(false);
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays('2025-12-31', 1)).toBe('2026-01-01');
    expect(addDays('2025-01-01', -1)).toBe('2024-12-31');
    expect(addDays('2025-01-31', 1)).toBe('2025-02-01');
    expect(addDays('2025-04-27', 0)).toBe('2025-04-27');
  });

  it('handles leap years correctly', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2024-02-29', 1)).toBe('2024-03-01');
    expect(addDays('2025-02-28', 1)).toBe('2025-03-01');
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2025)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2025, 2)).toBe(28);
    expect(daysInMonth(2025, 4)).toBe(30);
    expect(daysInMonth(2025, 12)).toBe(31);
  });

  it('computes differences in whole days', () => {
    expect(diffInDays('2025-01-01', '2025-01-01')).toBe(0);
    expect(diffInDays('2025-01-01', '2025-01-31')).toBe(30);
    expect(diffInDays('2025-12-31', '2026-01-01')).toBe(1);
    expect(diffInDays('2025-06-10', '2025-06-01')).toBe(-9);
  });

  it('compares dates', () => {
    expect(compareDates('2025-01-01', '2025-01-01')).toBe(0);
    expect(isBefore('2025-01-01', '2025-01-02')).toBe(true);
    expect(isAfter('2025-01-02', '2025-01-01')).toBe(true);
    expect(clampDate('2025-06-15', '2025-01-01', '2025-12-31')).toBe('2025-06-15');
    expect(clampDate('2024-06-15', '2025-01-01', '2025-12-31')).toBe('2025-01-01');
  });

  it('determines weekdays', () => {
    expect(getWeekday('2025-06-01')).toBe(0); // Sunday
    expect(getISOWeekday('2025-06-01')).toBe(7);
    expect(getISOWeekday('2025-06-02')).toBe(1); // Monday
    expect(getISOWeekday('2025-01-01')).toBe(3); // Wednesday
    expect(getYear('2025-04-27')).toBe(2025);
    expect(getMonth('2025-04-27')).toBe(4);
  });

  it('lists inclusive date ranges', () => {
    const days = eachDayInRange('2025-12-30', '2026-01-02');
    expect(days).toEqual(['2025-12-30', '2025-12-31', '2026-01-01', '2026-01-02']);
    expect(() => eachDayInRange('2025-01-02', '2025-01-01')).toThrow();
  });

  it('detects weekends and start of week', () => {
    expect(isWeekend('2025-06-07')).toBe(true); // Saturday
    expect(isWeekend('2025-06-08')).toBe(true); // Sunday
    expect(isWeekend('2025-06-09')).toBe(false); // Monday
    expect(startOfWeek('2025-06-11', 1)).toBe('2025-06-09'); // Wednesday -> Monday
    expect(startOfWeek('2025-06-08', 1)).toBe('2025-06-02'); // Sunday -> previous Monday
  });

  it('computes ISO week numbers', () => {
    expect(getWeekNumber('2025-01-01')).toBe(1);
    expect(getWeekNumber('2025-01-06')).toBe(2);
    expect(getWeekNumber('2024-12-30')).toBe(1); // belongs to ISO week 1 of 2025
    expect(getWeekNumber('2025-12-29')).toBe(1); // belongs to ISO week 1 of 2026
  });

  it('is unaffected by daylight-saving transitions (UTC based)', () => {
    // EU daylight saving starts 2025-03-30.
    expect(diffInDays('2025-03-29', '2025-03-31')).toBe(2);
    expect(addDays('2025-03-29', 2)).toBe('2025-03-31');
    expect(diffInDays('2025-10-25', '2025-10-27')).toBe(2); // DST ends 2025-10-26
  });

  it('provides year bounds and quarters', () => {
    expect(startOfYear(2025)).toBe('2025-01-01');
    expect(endOfYear(2025)).toBe('2025-12-31');
    expect(getQuarter('2025-01-15')).toBe(1);
    expect(getQuarter('2025-05-05')).toBe(2);
    expect(getQuarter('2025-11-11')).toBe(4);
  });
});
