/**
 * Vacation calculator.
 *
 * Mode 1 - Desired days off:
 *   "How many leave days do I need to be off for X consecutive days?"
 *   For every start date, the cheapest period of at least X days is found
 *   (leave cost is non-decreasing in the end date, so the minimum sits at the
 *   shortest admissible end); the period is then extended through free days
 *   at no extra cost.
 *
 * Mode 2 - Available leave budget:
 *   "With X leave days, how many consecutive days can I be off?"
 *   Delegates to the optimization engine (Strategy A).
 *
 * Both modes share the same calculation engine and never double-count days.
 */

import { analyzePeriod } from './working-day-engine.js';
import { buildMetrics, makeCandidate, dedupeCandidates, findMaximumConsecutiveDays } from './optimization-engine.js';
import { getMonth } from './date-utils.js';

/**
 * Calculate everything for a requested period, including an explainable
 * breakdown of how the leave requirement was computed.
 * @param {string} startISO inclusive
 * @param {string} endISO inclusive
 * @param {import('./working-day-engine.js').DayContext} context
 */
export function calculatePeriod(startISO, endISO, context) {
  const analysis = analyzePeriod(startISO, endISO, context);
  return {
    ...analysis,
    explanation: {
      totalDays: analysis.totalDays,
      additionalLeaveDays: analysis.additionalLeaveDays,
      bookedLeaveValue: analysis.bookedLeaveValue,
      weekendDays: analysis.weekendDays,
      nonWorkingHolidayDays: analysis.nonWorkingHolidayDays,
      officialHolidayDays: analysis.officialHolidayDays,
      customNonWorkingDays: analysis.customNonWorkingDays,
      bookedDays: analysis.bookedDays,
      holidays: analysis.holidaysInPeriod.map((holiday) => holiday.nameKey || holiday.name),
      zeroLeave: analysis.zeroLeave,
      efficiency: analysis.efficiency,
    },
  };
}

function leaveBetween(metrics, s, e) {
  return metrics.sums.leave[e + 1] - metrics.sums.leave[s];
}

/**
 * MODE 1 - Minimum leave required for a desired number of consecutive days off.
 * @param {number} desiredDays desired consecutive days off (>= 1)
 * @param {import('./working-day-engine.js').DayContext} context
 * @param {Object} options
 * @param {string} options.startDate inclusive search range start
 * @param {string} options.endDate inclusive search range end
 * @param {number} [options.maxBudget] maximum leave days the user wants to spend
 * @param {number} [options.preferredMonth] 1-12, filter on period start month
 * @param {string} [options.preferredStartDate] period must include this date
 * @param {number} [options.limit] number of alternatives
 */
export function calculateDesiredDaysOff(desiredDays, context, options) {
  const { startDate, endDate, maxBudget = Infinity, preferredMonth = null, preferredStartDate = null, limit = 5 } =
    options;
  if (!Number.isInteger(desiredDays) || desiredDays < 1) {
    throw new Error(`desiredDays must be a positive integer, got ${desiredDays}`);
  }
  const metrics = buildMetrics(startDate, endDate, context);
  const n = metrics.dates.length;
  const prefIdx = preferredStartDate ? metrics.dates.indexOf(preferredStartDate) : -1;
  const candidates = [];
  let minCostOverall = Infinity;

  for (let s = 0; s < n; s += 1) {
    if (prefIdx >= 0 && s > prefIdx) continue;
    let eMin = s + desiredDays - 1;
    if (prefIdx >= 0) eMin = Math.max(eMin, prefIdx);
    if (eMin >= n) break;
    if (preferredMonth && getMonth(metrics.dates[s]) !== preferredMonth) continue;
    const cost = leaveBetween(metrics, s, eMin);
    minCostOverall = Math.min(minCostOverall, cost);
    if (cost > maxBudget) continue;
    let e = eMin;
    while (e + 1 < n && leaveBetween(metrics, s, e + 1) === cost) {
      e += 1;
    }
    candidates.push(makeCandidate(metrics, s, e));
  }

  const sorted = dedupeCandidates(candidates).sort(
    (a, b) =>
      a.leaveDays - b.leaveDays ||
      b.totalDays - a.totalDays ||
      a.startDate.localeCompare(b.startDate),
  );

  return {
    mode: 'DESIRED_DAYS_OFF',
    desiredDays,
    found: sorted.length > 0,
    minLeaveDaysRequired: minCostOverall === Infinity ? null : minCostOverall,
    best: sorted[0] || null,
    alternatives: sorted.slice(1, limit),
  };
}

/**
 * MODE 2 - Maximum consecutive days off with an available leave budget.
 * @param {number} budget available leave days
 * @param {import('./working-day-engine.js').DayContext} context
 * @param {Object} options startDate, endDate, optional preferredMonth, limit
 */
export function calculateAvailableBudget(budget, context, options) {
  const { startDate, endDate, preferredMonth = null, limit = 5 } = options;
  const filter = preferredMonth
    ? (candidate) => getMonth(candidate.startDate) === preferredMonth
    : undefined;
  const result = findMaximumConsecutiveDays(context, { startDate, endDate, budget, limit, filter });
  return {
    mode: 'AVAILABLE_BUDGET',
    budget,
    best: result.best,
    alternatives: result.alternatives,
    zeroLeavePeriods: result.zeroLeavePeriods,
  };
}
