import { describe, it, expect } from 'vitest';
import {
  findMaximumConsecutiveDays,
  findMaximumEfficiency,
  buildMetrics,
  scanMaximalPeriods,
  generatePortfolioCandidates,
} from '../../src/engine/optimization-engine.js';
import { isCompatiblePlan } from '../../src/engine/ranking-engine.js';
import { nlContext, syntheticContext } from '../helpers.js';

// Two work weeks without holidays:
// week 1: Mon 6 Jan - Fri 10 Jan, weekend 11/12 Jan
// week 2: Mon 13 Jan - Fri 17 Jan, weekend 18/19 Jan
const RANGE = { startDate: '2025-01-06', endDate: '2025-01-19' };
const YEAR_2025 = { startDate: '2025-01-01', endDate: '2025-12-31' };

describe('optimization engine - strategy A (maximum consecutive days)', () => {
  it('finds the longest period for a budget of 2 in a synthetic year', () => {
    const context = syntheticContext();
    const result = findMaximumConsecutiveDays(context, { ...RANGE, budget: 2 });
    expect(result.best.totalDays).toBe(4);
    expect(result.best.leaveDays).toBe(2);
  });

  it('finds the longest period for a budget of 1', () => {
    const context = syntheticContext();
    const result = findMaximumConsecutiveDays(context, { ...RANGE, budget: 1 });
    expect(result.best.totalDays).toBe(3);
    expect(result.best.leaveDays).toBe(1);
  });

  it('handles a zero budget with free weekend periods', () => {
    const context = syntheticContext();
    const result = findMaximumConsecutiveDays(context, { ...RANGE, budget: 0 });
    expect(result.best.zeroLeave).toBe(true);
    expect(result.best.totalDays).toBe(2);
    expect(result.best.leaveDays).toBe(0);
  });

  it('finds the Christmas period as longest in the Netherlands 2025 with 1 day', () => {
    const context = nlContext();
    const result = findMaximumConsecutiveDays(context, { ...YEAR_2025, budget: 1 });
    expect(result.best.totalDays).toBe(5);
    expect(result.best.leaveDays).toBe(1);
    expect(result.best.startDate <= '2025-12-25').toBe(true);
    expect(result.best.endDate >= '2025-12-26').toBe(true);
  });

  it('returns alternatives and separate zero-leave periods', () => {
    const context = nlContext();
    const result = findMaximumConsecutiveDays(context, { ...YEAR_2025, budget: 2, limit: 5 });
    expect(result.alternatives.length).toBeGreaterThan(0);
    expect(result.zeroLeavePeriods.length).toBeGreaterThan(0);
    for (const period of result.zeroLeavePeriods) {
      expect(period.zeroLeave).toBe(true);
      expect(period.efficiency).toBeNull();
    }
  });

  it('never double counts leave when bookings already exist', () => {
    const context = nlContext({
      bookings: [{ id: 'b1', startDate: '2025-12-24', endDate: '2025-12-24', type: 'FULL' }],
    });
    const result = findMaximumConsecutiveDays(context, { ...YEAR_2025, budget: 1 });
    // With 24 December already booked, the Christmas period costs nothing extra
    // and can extend further: 24-28 December = 5 days for 0 additional leave,
    // or 25-29 December = 5 days for 1 leave day (29th).
    expect(result.best.totalDays).toBeGreaterThanOrEqual(5);
    expect(result.best.leaveDays).toBeLessThanOrEqual(1);
  });
});

describe('optimization engine - strategy B (maximum efficiency)', () => {
  it('finds the most efficient periods in the synthetic range', () => {
    const context = syntheticContext();
    const result = findMaximumEfficiency(context, { ...RANGE, budget: 2 });
    expect(result.best.leaveDays).toBe(1);
    expect(result.best.totalDays).toBe(3);
    expect(result.best.efficiency).toBe(3);
  });

  it('finds the Christmas period with efficiency 5 in NL 2025', () => {
    const context = nlContext();
    const result = findMaximumEfficiency(context, { ...YEAR_2025, budget: 4 });
    expect(result.best.totalDays).toBe(5);
    expect(result.best.leaveDays).toBe(1);
    expect(result.best.efficiency).toBe(5);
  });

  it('never produces infinite efficiency and separates zero-leave periods', () => {
    const context = nlContext();
    const result = findMaximumEfficiency(context, { ...YEAR_2025, budget: 10 });
    for (const candidate of result.allCandidates) {
      expect(candidate.leaveDays).toBeGreaterThan(0);
      expect(Number.isFinite(candidate.efficiency)).toBe(true);
    }
    expect(result.zeroLeavePeriods.length).toBeGreaterThan(0);
    for (const period of result.zeroLeavePeriods) {
      expect(period.efficiency).toBeNull();
    }
  });
});

describe('optimization engine - internals', () => {
  it('scanMaximalPeriods respects the budget for every candidate', () => {
    const context = nlContext();
    const metrics = buildMetrics('2025-01-01', '2025-12-31', context);
    for (const budget of [0, 1, 2.5, 5]) {
      const candidates = scanMaximalPeriods(metrics, budget);
      for (const candidate of candidates) {
        expect(candidate.leaveDays).toBeLessThanOrEqual(budget);
      }
    }
  });

  it('generates portfolio candidates within budget', () => {
    const context = syntheticContext();
    const { candidates } = generatePortfolioCandidates(context, { ...RANGE, budget: 3 });
    expect(candidates.length).toBeGreaterThan(0);
    for (const candidate of candidates) {
      expect(candidate.leaveDays).toBeLessThanOrEqual(3);
      expect(candidate.zeroLeave).toBe(false);
    }
    // Candidates are sorted by end index for the interval scheduler.
    const ends = candidates.map((candidate) => candidate.endIndex);
    expect([...ends].sort((a, b) => a - b)).toEqual(ends);
  });

  it('generated candidates form compatible plans when disjoint', () => {
    const context = syntheticContext();
    const { candidates } = generatePortfolioCandidates(context, { ...RANGE, budget: 2 });
    const friWeekend1 = candidates.find((candidate) => candidate.startDate === '2025-01-10');
    const friWeekend2 = candidates.find((candidate) => candidate.startDate === '2025-01-17');
    expect(friWeekend1).toBeDefined();
    expect(friWeekend2).toBeDefined();
    expect(isCompatiblePlan([friWeekend1, friWeekend2])).toBe(true);
  });
});

describe('optimization engine - annual-plan candidate pool', () => {
  it('scans leave budgets above the former 10-day cap', () => {
    const context = nlContext();
    const { candidates } = generatePortfolioCandidates(context, { ...YEAR_2025, budget: 20 });
    expect(candidates.some((candidate) => candidate.leaveDays > 10)).toBe(true);
    expect(candidates.every((candidate) => candidate.leaveDays <= 20)).toBe(true);
  });
});
