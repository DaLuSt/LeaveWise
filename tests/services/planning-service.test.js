import { describe, it, expect } from 'vitest';
import {
  getLeaveBalance,
  getPlannedLeaveDays,
  addRecommendationToBookings,
  getDashboardData,
  getRecommendations,
  buildContext,
  previewPeriod,
} from '../../src/services/planning-service.js';
import { createDefaultState } from '../../src/services/storage-service.js';
import { getDayInfo } from '../../src/engine/working-day-engine.js';

function stateWith(bookings = []) {
  const state = createDefaultState(new Date('2025-06-15T12:00:00Z'));
  state.settings.year = 2025;
  state.settings.annualLeaveAllowance = 20;
  state.bookings = bookings;
  return state;
}

describe('planning service - leave balance', () => {
  it('counts planned leave on scheduled working days only', () => {
    const state = stateWith([
      { id: 'b1', startDate: '2025-05-30', endDate: '2025-05-30', type: 'FULL' },
      { id: 'b2', startDate: '2025-05-31', endDate: '2025-06-01', type: 'FULL' }, // weekend
    ]);
    expect(getPlannedLeaveDays(state)).toBe(1);
    const balance = getLeaveBalance(state);
    expect(balance).toEqual({ allowance: 20, used: 0, planned: 1, remaining: 19 });
  });

  it('counts half days as 0.5', () => {
    const state = stateWith([
      { id: 'b1', startDate: '2025-05-30', endDate: '2025-05-30', type: 'HALF_AM' },
    ]);
    expect(getPlannedLeaveDays(state)).toBe(0.5);
    expect(getLeaveBalance(state).remaining).toBe(19.5);
  });

  it('subtracts already used days', () => {
    const state = stateWith();
    state.settings.alreadyUsedDays = 5;
    expect(getLeaveBalance(state).remaining).toBe(15);
  });
});

describe('planning service - applying recommendations', () => {
  it('books only the days that require leave (Ascension Day weekend)', () => {
    const state = stateWith();
    const result = addRecommendationToBookings(state, { startDate: '2025-05-29', endDate: '2025-06-01' });
    expect(result.addedLeaveDays).toBe(1);
    expect(result.addedBookings).toHaveLength(1);
    expect(result.addedBookings[0].startDate).toBe('2025-05-30');
    expect(result.addedBookings[0].endDate).toBe('2025-05-30');
    expect(result.state.bookings).toHaveLength(1);
    // The original state is untouched.
    expect(state.bookings).toHaveLength(0);
  });

  it('is idempotent: applying twice never double counts leave', () => {
    const state = stateWith();
    const candidate = { startDate: '2025-05-29', endDate: '2025-06-01' };
    const first = addRecommendationToBookings(state, candidate);
    const second = addRecommendationToBookings(first.state, candidate);
    expect(second.addedLeaveDays).toBe(0);
    expect(second.addedBookings).toHaveLength(0);
    expect(second.skippedDays).toBe(1);
    expect(getPlannedLeaveDays(second.state)).toBe(1);
  });

  it('completes an existing half day booking with an exact half day', () => {
    const state = stateWith([
      { id: 'b1', startDate: '2025-05-30', endDate: '2025-05-30', type: 'HALF_AM' },
    ]);
    const result = addRecommendationToBookings(state, { startDate: '2025-05-30', endDate: '2025-05-30' });
    expect(result.addedLeaveDays).toBe(0.5);
    // The existing morning booking is completed with an afternoon booking.
    expect(result.addedBookings[0].type).toBe('HALF_PM');
    expect(getPlannedLeaveDays(result.state)).toBe(1);
  });

  it('does not book leave on public holidays or weekends', () => {
    const state = stateWith();
    const result = addRecommendationToBookings(state, { startDate: '2025-12-25', endDate: '2025-12-28' });
    expect(result.addedLeaveDays).toBe(0);
    expect(result.addedBookings).toHaveLength(0);
  });
});

describe('planning service - dashboard and recommendations', () => {
  it('computes dashboard data from real state', () => {
    const state = stateWith([
      { id: 'b1', startDate: '2025-05-30', endDate: '2025-05-30', type: 'FULL' },
    ]);
    const data = getDashboardData(state, '2025-06-15');
    expect(data.monthly).toHaveLength(12);
    expect(data.monthly[4].bookedLeave).toBe(1); // May
    expect(data.balance.remaining).toBe(19);
    expect(data.configuredHolidays).toBe(11);
    expect(data.bestPeriod).not.toBeNull();
    expect(data.bestPeriod.totalDays).toBeGreaterThanOrEqual(4);
  });

  it('returns recommendations for all three strategies', () => {
    const state = stateWith();
    const consecutive = getRecommendations(state, { strategy: 'MAX_CONSECUTIVE' });
    expect(consecutive.items.length).toBeGreaterThan(0);
    expect(consecutive.items[0].explanation).toBeDefined();

    const efficiency = getRecommendations(state, { strategy: 'MAX_EFFICIENCY' });
    expect(efficiency.items.length).toBeGreaterThan(0);
    expect(efficiency.zeroLeavePeriods.length).toBeGreaterThan(0);

    const plan = getRecommendations(state, { strategy: 'ANNUAL_PLAN' });
    expect(plan.plan.periods.length).toBeGreaterThan(0);
    expect(plan.plan.totalLeaveDays).toBeLessThanOrEqual(20);
  });

  it('rejected recommendations are excluded', () => {
    const state = stateWith();
    const first = getRecommendations(state, { strategy: 'MAX_CONSECUTIVE', limit: 3 });
    const key = first.items[0].key;
    state.rejectedRecommendations.push(key);
    const second = getRecommendations(state, { strategy: 'MAX_CONSECUTIVE', limit: 3 });
    expect(second.items.some((item) => item.key === key)).toBe(false);
  });

  it('previews periods and builds contexts', () => {
    const state = stateWith();
    const preview = previewPeriod(state, '2025-05-29', '2025-06-01');
    expect(preview.additionalLeaveDays).toBe(1);
    const context = buildContext(state, '2025-01-01', '2025-12-31');
    expect(getDayInfo('2025-05-29', context).isNonWorkingHoliday).toBe(true);
  });
});

describe('planning service - hour-based leave and work hours', () => {
  it('uses contracted work hours in the day context', () => {
    const state = stateWith([]);
    state.settings.workHours = { 5: 4 };
    const context = buildContext(state, '2025-01-01', '2025-12-31');
    expect(getDayInfo('2025-01-10', context).workHours).toBe(4); // Friday
    expect(getDayInfo('2025-01-06', context).workHours).toBe(8); // Monday default
  });

  it('counts hour-based bookings as fractional planned leave', () => {
    const state = stateWith([{ id: 'b1', startDate: '2025-01-06', endDate: '2025-01-06', hours: 3 }]);
    expect(getPlannedLeaveDays(state)).toBe(0.375);
    const balance = getLeaveBalance(state);
    expect(balance.planned).toBe(0.375);
    expect(balance.remaining).toBe(19.625);
  });
});

describe('planning service - multi-year recommendations', () => {
  it('builds an annual plan across two calendar years', () => {
    const state = stateWith();
    const result = getRecommendations(state, { strategy: 'ANNUAL_PLAN', startYear: 2025, endYear: 2026 });
    expect(result.plan.periods.length).toBeGreaterThan(0);
    for (const period of result.plan.periods) {
      expect(period.startDate >= '2025-01-01').toBe(true);
      expect(period.endDate <= '2026-12-31').toBe(true);
    }
    expect(result.plan.totalLeaveDays).toBeLessThanOrEqual(20);
  });

  it('clamps an end year before the start year to a single year', () => {
    const state = stateWith();
    const result = getRecommendations(state, { strategy: 'ANNUAL_PLAN', startYear: 2026, endYear: 2025 });
    expect(result.plan.periods.length).toBeGreaterThan(0);
    for (const period of result.plan.periods) {
      expect(period.startDate >= '2026-01-01').toBe(true);
      expect(period.endDate <= '2026-12-31').toBe(true);
    }
  });
});

describe('planning service - annual plan preferences', () => {
  it('uses the saved month preference', () => {
    const state = stateWith();
    state.settings.optimization.preferredMonths = [7];
    const result = getRecommendations(state, { strategy: 'ANNUAL_PLAN' });
    expect(result.plan.periods.length).toBeGreaterThan(0);
    for (const period of result.plan.periods) {
      expect(period.startDate <= '2025-07-31' && period.endDate >= '2025-07-01').toBe(true);
    }
  });

  it('accepts explicit custom periods without changing saved settings', () => {
    const state = stateWith();
    const result = getRecommendations(state, {
      strategy: 'ANNUAL_PLAN',
      preferredPeriods: [{ startDate: '2025-05-29', endDate: '2025-06-01' }],
    });
    expect(result.plan.periods.length).toBeGreaterThan(0);
    expect(state.settings.optimization.preferredPeriods).toEqual([]);
  });
});
