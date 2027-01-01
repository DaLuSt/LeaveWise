import { describe, it, expect } from 'vitest';
import { optimizeAnnualPlan, PlanningPriority } from '../../src/engine/portfolio-optimizer.js';
import { isCompatiblePlan } from '../../src/engine/ranking-engine.js';
import { nlContext, syntheticContext, holiday } from '../helpers.js';

const RANGE = { startDate: '2025-01-06', endDate: '2025-01-19' };
const YEAR_2025 = { startDate: '2025-01-01', endDate: '2025-12-31' };

describe('portfolio optimizer - strategy C (annual plan)', () => {
  it('combines two compatible weekends instead of one long period', () => {
    const context = syntheticContext();
    const plan = optimizeAnnualPlan(context, { ...RANGE, budget: 2, priority: PlanningPriority.TOTAL_DAYS });
    // Two Friday-weekend periods (3 + 3 days) beat a single 4-day period.
    expect(plan.periods).toHaveLength(2);
    expect(plan.totalDaysOff).toBe(6);
    expect(plan.totalLeaveDays).toBe(2);
    expect(isCompatiblePlan(plan.periods)).toBe(true);
  });

  it('maximizes the number of periods with the PERIODS priority', () => {
    const context = syntheticContext();
    const plan = optimizeAnnualPlan(context, { ...RANGE, budget: 4, priority: PlanningPriority.PERIODS });
    // Every period costs at least 1 leave day, so at most 4 periods; four
    // disjoint single days are achievable.
    expect(plan.periods).toHaveLength(4);
    expect(plan.totalLeaveDays).toBeLessThanOrEqual(4);
    expect(isCompatiblePlan(plan.periods)).toBe(true);
  });

  it('respects the leave budget and never overlaps periods', () => {
    const context = nlContext();
    for (const priority of Object.values(PlanningPriority)) {
      const plan = optimizeAnnualPlan(context, { ...YEAR_2025, budget: 5, priority });
      expect(plan.totalLeaveDays).toBeLessThanOrEqual(5);
      expect(isCompatiblePlan(plan.periods)).toBe(true);
      const keys = plan.periods.map((period) => period.key);
      expect(new Set(keys).size).toBe(keys.length);
    }
  });

  it('finds a valuable plan in the Netherlands with 5 leave days', () => {
    const context = nlContext();
    const plan = optimizeAnnualPlan(context, {
      ...YEAR_2025,
      budget: 5,
      priority: PlanningPriority.TOTAL_DAYS,
    });
    // Christmas (5d/1), Hemelvaart (4d/1), Paasmaandag (4d/1), Pinksteren (4d/1)
    // and Koningsdag (3d/1) are all compatible: at least 20 days off.
    expect(plan.totalDaysOff).toBeGreaterThanOrEqual(20);
    expect(plan.totalLeaveDays).toBeLessThanOrEqual(5);
  });

  it('rewards quarter distribution with the BALANCED priority', () => {
    const context = nlContext();
    const plan = optimizeAnnualPlan(context, {
      ...YEAR_2025,
      budget: 5,
      priority: PlanningPriority.BALANCED,
    });
    expect(plan.quartersCovered).toBeGreaterThanOrEqual(2);
    expect(isCompatiblePlan(plan.periods)).toBe(true);
  });

  it('returns an empty plan for a zero budget', () => {
    const context = syntheticContext();
    const plan = optimizeAnnualPlan(context, { ...RANGE, budget: 0 });
    expect(plan.periods).toEqual([]);
    expect(plan.totalDaysOff).toBe(0);
  });

  it('handles half-day leave budgets', () => {
    const context = syntheticContext({
      bookings: [{ id: 'b1', startDate: '2025-01-10', endDate: '2025-01-10', type: 'HALF_AM' }],
    });
    const plan = optimizeAnnualPlan(context, { ...RANGE, budget: 1.5, priority: PlanningPriority.TOTAL_DAYS });
    expect(plan.totalLeaveDays).toBeLessThanOrEqual(1.5);
    expect(isCompatiblePlan(plan.periods)).toBe(true);
  });
});

describe('portfolio optimizer - multi-year ranges and large budgets', () => {
  it('builds a combined plan across two calendar years', () => {
    const context = syntheticContext({
      startDate: '2025-01-01',
      endDate: '2026-12-31',
      holidays: [holiday({ id: 'christmas-eve-2026', date: '2026-12-24', year: 2026 })],
    });
    const plan = optimizeAnnualPlan(context, {
      startDate: '2025-01-01',
      endDate: '2026-12-31',
      budget: 1,
      priority: PlanningPriority.TOTAL_DAYS,
    });
    // The only 4-day period (Thu 24 Dec 2026 holiday + Fri + weekend) beats
    // every regular 3-day weekend in 2025 and 2026.
    expect(plan.periods).toHaveLength(1);
    expect(plan.periods[0].startDate).toBe('2026-12-24');
    expect(plan.periods[0].endDate).toBe('2026-12-27');
    expect(plan.totalDaysOff).toBe(4);
    expect(plan.totalLeaveDays).toBe(1);
    expect(plan.quartersCovered).toBe(1);
    expect(isCompatiblePlan(plan.periods)).toBe(true);
  });

  it('uses leave budgets above the former 10-day candidate cap', () => {
    const context = nlContext();
    const plan = optimizeAnnualPlan(context, {
      ...YEAR_2025,
      budget: 25,
      priority: PlanningPriority.TOTAL_DAYS,
    });
    expect(plan.totalLeaveDays).toBeGreaterThan(10);
    expect(plan.totalLeaveDays).toBeLessThanOrEqual(25);
    expect(isCompatiblePlan(plan.periods)).toBe(true);
  });

  it('supports a multi-year plan with a regular allowance', () => {
    const context = nlContext({ startDate: '2025-01-01', endDate: '2026-12-31' });
    const plan = optimizeAnnualPlan(context, {
      startDate: '2025-01-01',
      endDate: '2026-12-31',
      budget: 20,
      priority: PlanningPriority.BALANCED,
    });
    expect(plan.periods.length).toBeGreaterThan(0);
    expect(plan.totalLeaveDays).toBeLessThanOrEqual(20);
    expect(plan.quartersCovered).toBeGreaterThanOrEqual(2);
    expect(isCompatiblePlan(plan.periods)).toBe(true);
  });
});

describe('portfolio optimizer - planning preferences', () => {
  it('limits an annual plan to a preferred month', () => {
    const plan = optimizeAnnualPlan(nlContext(), {
      ...YEAR_2025,
      budget: 5,
      priority: PlanningPriority.TOTAL_DAYS,
      preferredMonths: [7],
    });
    expect(plan.periods.length).toBeGreaterThan(0);
    for (const period of plan.periods) {
      expect(period.startDate <= '2025-07-31' && period.endDate >= '2025-07-01').toBe(true);
    }
    expect(plan.totalLeaveDays).toBeLessThanOrEqual(5);
    expect(isCompatiblePlan(plan.periods)).toBe(true);
  });

  it('limits an annual plan to a custom period', () => {
    const plan = optimizeAnnualPlan(nlContext(), {
      ...YEAR_2025,
      budget: 1,
      priority: PlanningPriority.TOTAL_DAYS,
      preferredPeriods: [{ startDate: '2025-05-29', endDate: '2025-06-01' }],
    });
    expect(plan.periods.length).toBeGreaterThan(0);
    for (const period of plan.periods) {
      expect(period.startDate <= '2025-06-01' && period.endDate >= '2025-05-29').toBe(true);
    }
    expect(isCompatiblePlan(plan.periods)).toBe(true);
  });

  it('returns an empty plan when no candidate matches the preferences', () => {
    const plan = optimizeAnnualPlan(nlContext(), {
      ...YEAR_2025,
      budget: 5,
      preferredPeriods: [{ startDate: '2024-01-01', endDate: '2024-01-02' }],
    });
    expect(plan.periods).toEqual([]);
    expect(plan.totalDaysOff).toBe(0);
  });
});
