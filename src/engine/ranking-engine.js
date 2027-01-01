/**
 * Recommendation ranking.
 *
 * Transparent, deterministic sorting plus explanation data. Every
 * recommendation carries the numbers behind its calculation so the UI can
 * explain it; the engine itself never contains translation strings.
 */

export const RecommendationSort = Object.freeze({
  LONGEST: 'LONGEST',
  FEWEST_LEAVE: 'FEWEST_LEAVE',
  HIGHEST_EFFICIENCY: 'HIGHEST_EFFICIENCY',
  EARLIEST: 'EARLIEST',
});

const comparators = {
  [RecommendationSort.LONGEST]: (a, b) =>
    b.totalDays - a.totalDays || a.leaveDays - b.leaveDays || a.startDate.localeCompare(b.startDate),
  [RecommendationSort.FEWEST_LEAVE]: (a, b) =>
    a.leaveDays - b.leaveDays || b.totalDays - a.totalDays || a.startDate.localeCompare(b.startDate),
  [RecommendationSort.HIGHEST_EFFICIENCY]: (a, b) =>
    (b.efficiency ?? -1) - (a.efficiency ?? -1) || b.totalDays - a.totalDays || a.leaveDays - b.leaveDays,
  [RecommendationSort.EARLIEST]: (a, b) =>
    a.startDate.localeCompare(b.startDate) || b.totalDays - a.totalDays,
};

/**
 * @param {Object[]} candidates
 * @param {Object} [options]
 * @param {string} [options.sortBy] RecommendationSort value
 * @param {number} [options.limit] maximum number of results
 * @returns {Object[]} sorted candidates
 */
export function rankRecommendations(candidates, { sortBy = RecommendationSort.LONGEST, limit } = {}) {
  const comparator = comparators[sortBy] || comparators[RecommendationSort.LONGEST];
  const sorted = [...candidates].sort(comparator);
  return limit ? sorted.slice(0, limit) : sorted;
}

/**
 * Explanation data for a recommendation. Holiday names are returned as
 * translation keys (or free text for custom holidays) so the presentation
 * layer can localize them.
 * @param {Object} candidate candidate including holidaysInPeriod
 * @returns {Object} explanation data
 */
export function buildExplanation(candidate) {
  return {
    startDate: candidate.startDate,
    endDate: candidate.endDate,
    totalDays: candidate.totalDays,
    leaveDays: candidate.leaveDays,
    weekendDays: candidate.weekendDays,
    nonWorkingHolidayDays: candidate.nonWorkingHolidayDays,
    officialHolidayDays: candidate.officialHolidayDays,
    bookedDays: candidate.bookedDays,
    bookedLeaveValue: candidate.bookedLeaveValue,
    efficiency: candidate.efficiency,
    zeroLeave: candidate.zeroLeave,
    holidays: (candidate.holidaysInPeriod || []).map((holiday) => holiday.nameKey || holiday.name),
  };
}

/**
 * Check whether a combined plan is compatible: periods must be pairwise
 * disjoint in calendar time, which guarantees no leave day is counted twice.
 * @param {Object[]} periods
 * @returns {boolean}
 */
export function isCompatiblePlan(periods) {
  const sorted = [...periods].sort((a, b) => a.startDate.localeCompare(b.startDate));
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i].startDate <= sorted[i - 1].endDate) {
      return false;
    }
  }
  return true;
}
