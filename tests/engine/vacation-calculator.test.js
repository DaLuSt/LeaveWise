import { describe, it, expect } from 'vitest';
import { calculatePeriod, calculateDesiredDaysOff, calculateAvailableBudget } from '../../src/engine/vacation-calculator.js';
import { nlContext } from '../helpers.js';

const YEAR = { startDate: '2025-01-01', endDate: '2025-12-31' };

describe('vacation calculator - period analysis', () => {
  it('calculates a period across a public holiday and weekend', () => {
    const context = nlContext();
    const result = calculatePeriod('2025-05-29', '2025-06-01', context);
    expect(result.totalDays).toBe(4);
    expect(result.additionalLeaveDays).toBe(1);
    expect(result.explanation.weekendDays).toBe(2);
    expect(result.explanation.holidays).toContain('holidays.hemelvaartsdag');
  });

  it('calculates periods crossing year boundaries', () => {
    const context = nlContext({ startDate: '2025-01-01', endDate: '2026-12-31' });
    const result = calculatePeriod('2025-12-24', '2026-01-02', context);
    expect(result.totalDays).toBe(10);
    // Working days needing leave: 24, 29, 30, 31 Dec and 2 Jan = 5.
    // 25/26 Dec are holidays, 27/28 Dec weekend, 1 Jan is a holiday.
    expect(result.additionalLeaveDays).toBe(5);
  });
});

describe('vacation calculator - mode 1 (desired days off)', () => {
  it('finds a zero-leave period for 4 consecutive days off (Christmas 2025)', () => {
    const context = nlContext();
    const result = calculateDesiredDaysOff(4, context, YEAR);
    expect(result.found).toBe(true);
    // 25-28 December 2025: two holidays plus a weekend, no leave needed.
    expect(result.minLeaveDaysRequired).toBe(0);
    expect(result.best.zeroLeave).toBe(true);
    expect(result.best.leaveDays).toBe(0);
    expect(result.best.totalDays).toBeGreaterThanOrEqual(4);
  });

  it('finds 1 leave day for 4 days off in May (Ascension Day week)', () => {
    const context = nlContext();
    const result = calculateDesiredDaysOff(4, context, { ...YEAR, preferredMonth: 5 });
    expect(result.found).toBe(true);
    expect(result.minLeaveDaysRequired).toBe(1);
    expect(result.best.leaveDays).toBe(1);
    expect(result.best.totalDays).toBeGreaterThanOrEqual(4);
  });

  it('finds 5 days off for 1 leave day around Christmas 2025', () => {
    const context = nlContext();
    const result = calculateDesiredDaysOff(5, context, YEAR);
    expect(result.minLeaveDaysRequired).toBe(1);
    expect(result.best.totalDays).toBe(5);
    expect(result.best.leaveDays).toBe(1);
    expect(result.best.startDate <= '2025-12-25').toBe(true);
    expect(result.best.endDate >= '2025-12-26').toBe(true);
  });

  it('requires 2 leave days for 6 consecutive days off', () => {
    const context = nlContext();
    const result = calculateDesiredDaysOff(6, context, YEAR);
    expect(result.minLeaveDaysRequired).toBe(2);
    expect(result.best.leaveDays).toBe(2);
    expect(result.best.totalDays).toBeGreaterThanOrEqual(6);
  });

  it('requires 3 leave days for 7 consecutive days off', () => {
    const context = nlContext();
    const result = calculateDesiredDaysOff(7, context, YEAR);
    expect(result.minLeaveDaysRequired).toBe(3);
  });

  it('reports when the budget is insufficient', () => {
    const context = nlContext();
    // The longest zero-leave run in 2025 is 4 days, so 5 days cannot be
    // realized without leave.
    const result = calculateDesiredDaysOff(5, context, { ...YEAR, maxBudget: 0 });
    expect(result.found).toBe(false);
    expect(result.minLeaveDaysRequired).toBe(1);
    expect(result.best).toBeNull();
  });

  it('respects a preferred month', () => {
    const context = nlContext();
    const result = calculateDesiredDaysOff(4, context, { ...YEAR, preferredMonth: 5 });
    expect(result.best).not.toBeNull();
    expect(result.best.startDate.startsWith('2025-05')).toBe(true);
    expect(result.best.leaveDays).toBe(1); // Hemelvaartsdag week
  });

  it('respects a preferred start date', () => {
    const context = nlContext();
    const result = calculateDesiredDaysOff(4, context, { ...YEAR, preferredStartDate: '2025-05-29' });
    expect(result.best).not.toBeNull();
    expect(result.best.startDate <= '2025-05-29').toBe(true);
    expect(result.best.endDate >= '2025-05-29').toBe(true);
    expect(result.best.leaveDays).toBe(1);
  });

  it('validates the desired number of days', () => {
    const context = nlContext();
    expect(() => calculateDesiredDaysOff(0, context, YEAR)).toThrow();
    expect(() => calculateDesiredDaysOff(2.5, context, YEAR)).toThrow();
  });
});

describe('vacation calculator - mode 2 (available budget)', () => {
  it('maximizes consecutive days off with 1 leave day', () => {
    const context = nlContext();
    const result = calculateAvailableBudget(1, context, YEAR);
    expect(result.best.totalDays).toBe(5);
    expect(result.best.leaveDays).toBe(1);
    // The best period is around Christmas (25/26 December are holidays).
    expect(result.best.startDate <= '2025-12-25').toBe(true);
    expect(result.best.endDate >= '2025-12-26').toBe(true);
  });

  it('handles a zero budget with zero-leave periods', () => {
    const context = nlContext();
    const result = calculateAvailableBudget(0, context, YEAR);
    expect(result.best.zeroLeave).toBe(true);
    expect(result.best.leaveDays).toBe(0);
    expect(result.best.totalDays).toBe(4); // 25-28 December 2025
    expect(result.best.efficiency).toBeNull();
  });

  it('respects a preferred month', () => {
    const context = nlContext();
    const result = calculateAvailableBudget(1, context, { ...YEAR, preferredMonth: 5 });
    expect(result.best.startDate.startsWith('2025-05')).toBe(true);
    expect(result.best.totalDays).toBe(4); // Hemelvaartsdag week
  });
});
