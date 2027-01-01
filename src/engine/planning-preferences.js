import { compareDates, getMonth, isValidISODate } from './date-utils.js';

export function candidateMatchesPreferences(
  candidate,
  metrics,
  { preferredMonths = [], preferredPeriods = [] } = {},
) {
  const months = new Set(Array.isArray(preferredMonths) ? preferredMonths : []);
  const periods = Array.isArray(preferredPeriods) ? preferredPeriods : [];
  if (months.size === 0 && periods.length === 0) return true;

  if (
    periods.some(
      (period) =>
        period && candidate.startDate <= period.endDate && candidate.endDate >= period.startDate,
    )
  ) {
    return true;
  }

  for (let index = candidate.startIndex; index <= candidate.endIndex; index += 1) {
    if (months.has(getMonth(metrics.dates[index]))) return true;
  }
  return false;
}

export function validatePlanningPreferences({ preferredMonths, preferredPeriods } = {}) {
  const errors = [];
  if (
    preferredMonths !== undefined &&
    (!Array.isArray(preferredMonths) ||
      preferredMonths.some((month) => !Number.isInteger(month) || month < 1 || month > 12))
  ) {
    errors.push('invalid preferredMonths');
  }
  if (
    preferredPeriods !== undefined &&
    (!Array.isArray(preferredPeriods) ||
      preferredPeriods.some(
        (period) =>
          !period ||
          typeof period !== 'object' ||
          !isValidISODate(period.startDate) ||
          !isValidISODate(period.endDate) ||
          compareDates(period.startDate, period.endDate) > 0,
      ))
  ) {
    errors.push('invalid preferredPeriods');
  }
  return errors;
}
