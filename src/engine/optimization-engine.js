/**
 * Optimization engine.
 *
 * Country-agnostic: it only consumes a normalized DayContext. Three strategies:
 *
 * STRATEGY A - Maximum consecutive days off:
 *   For every possible start date, extend the period as far as possible while
 *   the required leave stays within the budget. Uses a two-pointer scan over
 *   prefix sums of leaveRequired, so the whole year is searched in O(n).
 *
 * STRATEGY B - Maximum efficiency:
 *   Efficiency = total days off / additional leave days required. Scans all
 *   leave budgets up to a bounded cap so low-cost, high-ratio periods surface.
 *   Zero-leave periods (pure weekend/holiday runs) are returned separately and
 *   never produce infinite efficiency values.
 *
 * All candidates carry a full, explainable breakdown.
 */

import { analyzePeriod } from './working-day-engine.js';
import { eachDayInRange, getDayOfMonth, getMonth } from './date-utils.js';
import { candidateMatchesPreferences } from './planning-preferences.js';

/** Upper bound of leave budget scanned for efficiency candidates (days). */
export const MAX_EFFICIENCY_SCAN_BUDGET = 14;

/**
 * Upper bound of leave budget scanned for annual-plan candidates (days).
 * Usual annual leave allowances stay well below this cap.
 */
export const MAX_PORTFOLIO_SCAN_BUDGET = 100;

/** Upper bound of the stratified candidate pool for the portfolio DP. */
const MAX_PORTFOLIO_CANDIDATES = 1000;

const PREFIX_KEYS = [
  'leave',
  'weekend',
  'officialHoliday',
  'nonWorkingHoliday',
  'custom',
  'bookedDays',
  'bookedLeaveValue',
  'scheduledWorking',
];

/**
 * Precompute per-day metrics and prefix sums over a date range.
 * @param {string} startISO
 * @param {string} endISO
 * @param {import('./working-day-engine.js').DayContext} context
 */
export function buildMetrics(startISO, endISO, context) {
  const dates = eachDayInRange(startISO, endISO);
  const sums = Object.fromEntries(PREFIX_KEYS.map((key) => [key, [0]]));

  for (const date of dates) {
    const info = analyzePeriod(date, date, context);
    sums.leave.push(sums.leave.at(-1) + info.additionalLeaveDays);
    sums.weekend.push(sums.weekend.at(-1) + (info.weekendDays > 0 ? 1 : 0));
    sums.officialHoliday.push(sums.officialHoliday.at(-1) + (info.officialHolidayDays > 0 ? 1 : 0));
    sums.nonWorkingHoliday.push(sums.nonWorkingHoliday.at(-1) + (info.nonWorkingHolidayDays > 0 ? 1 : 0));
    sums.custom.push(sums.custom.at(-1) + (info.customNonWorkingDays > 0 ? 1 : 0));
    sums.bookedDays.push(sums.bookedDays.at(-1) + (info.bookedDays > 0 ? 1 : 0));
    sums.bookedLeaveValue.push(sums.bookedLeaveValue.at(-1) + info.bookedLeaveValue);
    sums.scheduledWorking.push(sums.scheduledWorking.at(-1) + (info.scheduledWorkingDays > 0 ? 1 : 0));
  }

  return { dates, sums };
}

/** Sum of a prefix metric over the inclusive index range [s, e]. */
function rangeSum(metrics, key, s, e) {
  return metrics.sums[key][e + 1] - metrics.sums[key][s];
}

/**
 * Build a candidate recommendation from an index range.
 * @returns {Object} candidate
 */
export function makeCandidate(metrics, s, e) {
  const startDate = metrics.dates[s];
  const endDate = metrics.dates[e];
  const totalDays = e - s + 1;
  const leaveDays = rangeSum(metrics, 'leave', s, e);
  return {
    key: `${startDate}|${endDate}`,
    startDate,
    endDate,
    startIndex: s,
    endIndex: e,
    totalDays,
    leaveDays,
    weekendDays: rangeSum(metrics, 'weekend', s, e),
    officialHolidayDays: rangeSum(metrics, 'officialHoliday', s, e),
    nonWorkingHolidayDays: rangeSum(metrics, 'nonWorkingHoliday', s, e),
    customNonWorkingDays: rangeSum(metrics, 'custom', s, e),
    bookedDays: rangeSum(metrics, 'bookedDays', s, e),
    bookedLeaveValue: rangeSum(metrics, 'bookedLeaveValue', s, e),
    scheduledWorkingDays: rangeSum(metrics, 'scheduledWorking', s, e),
    zeroLeave: leaveDays === 0,
    efficiency: leaveDays > 0 ? totalDays / leaveDays : null,
  };
}

/**
 * Two-pointer scan: for every start index, the maximal end index whose leave
 * cost stays within budget. End indices never move backwards, so this is O(n).
 * @param {Object} metrics result of buildMetrics
 * @param {number} budget maximum additional leave days
 * @returns {Object[]} candidates (one per feasible start index)
 */
export function scanMaximalPeriods(metrics, budget) {
  const n = metrics.dates.length;
  const candidates = [];
  let e = -1;
  for (let s = 0; s < n; s += 1) {
    if (e < s - 1) e = s - 1;
    while (e + 1 < n && rangeSum(metrics, 'leave', s, e + 1) <= budget) {
      e += 1;
    }
    if (e >= s) {
      candidates.push(makeCandidate(metrics, s, e));
    }
  }
  return candidates;
}

/** Deduplicate candidates by interval, keeping the lowest leave cost. */
export function dedupeCandidates(candidates) {
  const map = new Map();
  for (const candidate of candidates) {
    const existing = map.get(candidate.key);
    if (!existing || candidate.leaveDays < existing.leaveDays) {
      map.set(candidate.key, candidate);
    }
  }
  return [...map.values()];
}

/**
 * Remove dominated candidates: A is dominated when B offers at least as many
 * days off for at most the same leave cost (with one strict improvement).
 */
export function filterDominated(candidates) {
  const result = [];
  for (let i = 0; i < candidates.length; i += 1) {
    const a = candidates[i];
    let dominated = false;
    for (let j = 0; j < candidates.length; j += 1) {
      if (i === j) continue;
      const b = candidates[j];
      const atLeastAsGood = b.totalDays >= a.totalDays && b.leaveDays <= a.leaveDays;
      const strictlyBetter = b.totalDays > a.totalDays || b.leaveDays < a.leaveDays;
      if (atLeastAsGood && strictlyBetter) {
        dominated = true;
        break;
      }
    }
    if (!dominated) result.push(a);
  }
  return result;
}

/**
 * Attach the detailed holiday breakdown to a candidate for display/explanation.
 * @param {Object} candidate
 * @param {import('./working-day-engine.js').DayContext} context
 * @returns {Object} candidate including holidaysInPeriod
 */
export function attachDetails(candidate, context) {
  const details = analyzePeriod(candidate.startDate, candidate.endDate, context);
  return { ...candidate, holidaysInPeriod: details.holidaysInPeriod };
}

function compareCandidates(sortBy) {
  switch (sortBy) {
    case 'FEWEST_LEAVE':
      return (a, b) => a.leaveDays - b.leaveDays || b.totalDays - a.totalDays || a.startDate.localeCompare(b.startDate);
    case 'HIGHEST_EFFICIENCY':
      return (a, b) => (b.efficiency ?? -1) - (a.efficiency ?? -1) || b.totalDays - a.totalDays || a.leaveDays - b.leaveDays;
    case 'EARLIEST':
      return (a, b) => a.startDate.localeCompare(b.startDate) || b.totalDays - a.totalDays;
    case 'LONGEST':
    default:
      return (a, b) => b.totalDays - a.totalDays || a.leaveDays - b.leaveDays || a.startDate.localeCompare(b.startDate);
  }
}

/**
 * Maximal runs of consecutive free days that require no leave at all.
 * Scanned separately with a zero budget so paid candidates never hide them.
 * @param {Object} metrics result of buildMetrics
 * @param {number} limit
 * @param {(candidate: Object) => boolean} [filter]
 * @returns {Object[]}
 */
export function maximalZeroLeavePeriods(metrics, limit, filter) {
  const scan = dedupeCandidates(scanMaximalPeriods(metrics, 0));
  const maximal = scan.filter(
    (candidate) =>
      !scan.some(
        (other) =>
          other !== candidate &&
          other.startIndex <= candidate.startIndex &&
          other.endIndex >= candidate.endIndex &&
          (other.startIndex < candidate.startIndex || other.endIndex > candidate.endIndex),
      ),
  );
  const sorted = maximal.sort(
    (a, b) => b.totalDays - a.totalDays || a.startDate.localeCompare(b.startDate),
  );
  return (filter ? sorted.filter(filter) : sorted).slice(0, limit);
}

/**
 * STRATEGY A - Maximum consecutive days off within a leave budget.
 * @param {import('./working-day-engine.js').DayContext} context
 * @param {Object} options
 * @param {string} options.startDate inclusive range start
 * @param {string} options.endDate inclusive range end
 * @param {number} options.budget available leave days
 * @param {number} [options.limit=5] number of alternatives
 * @param {(candidate: Object) => boolean} [options.filter] restrict candidates (e.g. by month)
 */
export function findMaximumConsecutiveDays(context, { startDate, endDate, budget, limit = 5, filter }) {
  const metrics = buildMetrics(startDate, endDate, context);
  const scan = scanMaximalPeriods(metrics, budget);
  const deduped = dedupeCandidates(filter ? scan.filter(filter) : scan);
  const undominated = filterDominated(deduped);
  const paid = undominated
    .filter((candidate) => !candidate.zeroLeave)
    .sort(compareCandidates('LONGEST'));
  const zeroLeavePeriods = maximalZeroLeavePeriods(metrics, limit, filter);
  return {
    strategy: 'MAX_CONSECUTIVE',
    metrics,
    best: paid[0] || zeroLeavePeriods[0] || null,
    alternatives: paid.slice(1, limit),
    zeroLeavePeriods,
    allCandidates: [...paid, ...zeroLeavePeriods],
  };
}

/**
 * STRATEGY B - Maximum efficiency (days off per leave day).
 * Zero-leave periods are returned separately; efficiency is never Infinity.
 * @param {import('./working-day-engine.js').DayContext} context
 * @param {Object} options same as findMaximumConsecutiveDays
 */
export function findMaximumEfficiency(context, { startDate, endDate, budget, limit = 5 }) {
  const metrics = buildMetrics(startDate, endDate, context);
  const cap = Math.max(0, Math.min(budget, MAX_EFFICIENCY_SCAN_BUDGET));
  const all = [];
  // Half-day steps so half-day leave budgets are covered too.
  for (let b = 0; b <= cap; b += 0.5) {
    all.push(...scanMaximalPeriods(metrics, b));
  }
  const deduped = dedupeCandidates(all);
  const paid = deduped.filter((candidate) => !candidate.zeroLeave).sort(compareCandidates('HIGHEST_EFFICIENCY'));
  return {
    strategy: 'MAX_EFFICIENCY',
    metrics,
    best: paid[0] || null,
    alternatives: paid.slice(1, limit),
    zeroLeavePeriods: maximalZeroLeavePeriods(metrics, limit),
    allCandidates: paid,
  };
}

/**
 * Generate the candidate pool for the annual portfolio optimizer.
 * Scans bounded leave budgets per period and keeps a stratified selection so
 * every leave-cost level stays represented.
 * @param {import('./working-day-engine.js').DayContext} context
 * @param {Object} options
 * @returns {Object[]} candidates sorted by end date
 */
export function generatePortfolioCandidates(
  context,
  { startDate, endDate, budget, preferredMonths = [], preferredPeriods = [] },
) {
  const metrics = buildMetrics(startDate, endDate, context);
  const cap = Math.max(0.5, Math.min(budget, MAX_PORTFOLIO_SCAN_BUDGET));
  const all = [];
  for (let b = 0.5; b <= cap; b += 0.5) {
    all.push(...scanMaximalPeriods(metrics, b));
  }
  let deduped = dedupeCandidates(all)
    .filter((candidate) => !candidate.zeroLeave && candidate.leaveDays <= budget)
    .filter((candidate) =>
      candidateMatchesPreferences(candidate, metrics, { preferredMonths, preferredPeriods }),
    );

  // Pareto-prune per start index: keep only candidates with strictly
  // increasing days off as leave cost increases.
  const byStart = new Map();
  for (const candidate of deduped) {
    if (!byStart.has(candidate.startIndex)) byStart.set(candidate.startIndex, []);
    byStart.get(candidate.startIndex).push(candidate);
  }
  const pareto = [];
  for (const list of byStart.values()) {
    list.sort((a, b) => a.leaveDays - b.leaveDays || b.totalDays - a.totalDays);
    let maxDays = -1;
    for (const candidate of list) {
      if (candidate.totalDays > maxDays) {
        pareto.push(candidate);
        maxDays = candidate.totalDays;
      }
    }
  }

  // Stratified cap: per leave-cost level keep the longest periods.
  const perCost = new Map();
  for (const candidate of pareto) {
    if (!perCost.has(candidate.leaveDays)) perCost.set(candidate.leaveDays, []);
    perCost.get(candidate.leaveDays).push(candidate);
  }
  const selected = [];
  // With more leave-cost levels (larger budgets) the per-level cap is lowered
  // so the total candidate pool stays bounded for the DP table.
  const perCostLimit = Math.max(3, Math.min(30, Math.ceil(MAX_PORTFOLIO_CANDIDATES / Math.max(1, perCost.size))));
  for (const list of perCost.values()) {
    list.sort((a, b) => b.totalDays - a.totalDays || a.startDate.localeCompare(b.startDate));
    selected.push(...list.slice(0, perCostLimit));
  }
  deduped = selected.sort((a, b) => a.endIndex - b.endIndex || a.startIndex - b.startIndex);
  return { metrics, candidates: deduped };
}

// Re-exported for consumers building month-scoped searches.
export { getMonth, getDayOfMonth };
