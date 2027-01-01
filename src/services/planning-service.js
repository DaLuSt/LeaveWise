/**
 * Planning service (application layer).
 *
 * Facade between the UI and the domain/calculation layer: builds normalized
 * contexts from application state, computes dashboard data, recommendations
 * and annual plans, and applies recommendations to bookings without silently
 * overwriting existing data.
 */

import { buildHolidaysByDate, resolveHolidaysForYear } from '../engine/holiday-engine.js';
import { createDayContext, expandBookings, getDayInfo, BookingType, bookingPortion } from '../engine/working-day-engine.js';
import {
  findMaximumConsecutiveDays,
  findMaximumEfficiency,
  attachDetails,
} from '../engine/optimization-engine.js';
import { optimizeAnnualPlan } from '../engine/portfolio-optimizer.js';
import { rankRecommendations, buildExplanation, RecommendationSort } from '../engine/ranking-engine.js';
import { calculateDesiredDaysOff, calculateAvailableBudget, calculatePeriod } from '../engine/vacation-calculator.js';
import { eachDayInRange, getYear, getMonth, startOfYear, endOfYear } from '../engine/date-utils.js';

/** @returns {{startDate: string, endDate: string}} inclusive range of a calendar year */
export function getYearRange(year) {
  return { startDate: startOfYear(year), endDate: endOfYear(year) };
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

// Leave balances keep four decimals so hour-based bookings (e.g. 3 of 8
// hours = 0.375 days) are not rounded away.
function round4(value) {
  return Math.round(value * 10000) / 10000;
}

/**
 * Build a normalized day context for a date range from application state.
 * @param {Object} state
 * @param {string} startISO
 * @param {string} endISO
 * @param {Object} [options] {recommendedDays: string[]}
 * @returns {import('../engine/working-day-engine.js').DayContext}
 */
export function buildContext(state, startISO, endISO, { recommendedDays = [] } = {}) {
  const holidaysByDate = buildHolidaysByDate(state.settings.country, startISO, endISO, state);
  const workHoursByWeekday = state.settings.workHours || {};
  return createDayContext({
    workingDays: state.settings.workingDays,
    workHoursByWeekday,
    holidaysByDate,
    customNonWorkingDays: new Set(state.customNonWorkingDays),
    bookingsByDate: expandBookings(state.bookings, { workHoursByWeekday }),
    recommendedDays: new Set(recommendedDays),
  });
}

/** Total leave days consumed by existing bookings (scheduled working days only). */
export function getPlannedLeaveDays(state) {
  if (state.bookings.length === 0) return 0;
  let total = 0;
  const bookingsByDate = expandBookings(state.bookings, { workHoursByWeekday: state.settings.workHours || {} });
  const years = new Set(state.bookings.map((booking) => getYear(booking.startDate)));
  for (const year of years) {
    const { startDate, endDate } = getYearRange(year);
    const context = buildContext(state, startDate, endDate);
    for (const date of eachDayInRange(startDate, endDate)) {
      if (bookingsByDate.has(date)) {
        total += getDayInfo(date, context).bookedLeaveUsed;
      }
    }
  }
  return round4(total);
}

/** @param {Object} state @returns {{allowance: number, used: number, planned: number, remaining: number}} */
export function getLeaveBalance(state) {
  const allowance = state.settings.annualLeaveAllowance;
  const used = state.settings.alreadyUsedDays;
  const planned = getPlannedLeaveDays(state);
  return {
    allowance,
    used,
    planned,
    remaining: round4(allowance - used - planned),
  };
}

/**
 * Apply a recommendation to the bookings: only days that actually require
 * leave are booked, grouped into contiguous ranges. Existing bookings are
 * never overwritten or double-counted.
 * @param {Object} state
 * @param {Object} candidate recommendation with startDate/endDate
 * @returns {{state: Object, addedLeaveDays: number, skippedDays: number, addedBookings: Object[]}}
 */
export function addRecommendationToBookings(state, candidate) {
  const context = buildContext(state, candidate.startDate, candidate.endDate);
  const additions = [];
  let runStart = null;
  let runEnd = null;
  let skippedDays = 0;
  const flush = () => {
    if (runStart) {
      additions.push({ startDate: runStart, endDate: runEnd, type: BookingType.FULL });
      runStart = null;
      runEnd = null;
    }
  };
  for (const date of eachDayInRange(candidate.startDate, candidate.endDate)) {
    const info = getDayInfo(date, context);
    if (info.leaveRequired >= 1) {
      if (runStart === null) runStart = date;
      runEnd = date;
      context.bookingsByDate.set(date, { type: BookingType.FULL });
    } else {
      flush();
      if (info.leaveRequired > 0) {
        // Half day still required: book the complementary half day so an
        // existing morning booking is completed by an afternoon booking (and
        // vice versa) instead of duplicating the same half.
        const existing = context.bookingsByDate.get(date);
        const complement =
          existing && existing.type === BookingType.HALF_AM ? BookingType.HALF_PM : BookingType.HALF_AM;
        additions.push({ startDate: date, endDate: date, type: complement });
        context.bookingsByDate.set(date, { type: complement });
      } else if (info.bookedPortion > 0) {
        skippedDays += 1;
      }
    }
  }
  flush();

  const addedBookings = additions.map((booking, index) => ({
    id: `booking-${Date.now()}-${index}`,
    ...booking,
  }));
  const newState = {
    ...state,
    bookings: [...state.bookings, ...addedBookings],
  };
  const addedLeaveDays = round2(
    addedBookings.reduce((sum, booking) => {
      const portion = bookingPortion(booking.type);
      return sum + eachDayInRange(booking.startDate, booking.endDate).length * portion;
    }, 0),
  );
  return { state: newState, addedLeaveDays, skippedDays, addedBookings };
}

function toRecommendationItems(candidates, context, { rejected = new Set() } = {}) {
  return candidates
    .filter((candidate) => !rejected.has(candidate.key))
    .map((candidate) => {
      const detailed = attachDetails(candidate, context);
      return { ...detailed, explanation: buildExplanation(detailed) };
    });
}

/**
 * Get recommendations for one of the three strategies.
 * @param {Object} state
 * @param {Object} options {strategy: 'MAX_CONSECUTIVE'|'MAX_EFFICIENCY'|'ANNUAL_PLAN', sortBy, priority, limit, startYear, endYear}
 * @returns {Object}
 */
export function getRecommendations(
  state,
  {
    strategy = 'MAX_CONSECUTIVE',
    sortBy,
    priority,
    limit = 5,
    startYear,
    endYear,
    preferredMonths,
    preferredPeriods,
  } = {},
) {
  // Optional year range so planning can span multiple calendar years; when
  // omitted the range is the configured calendar year.
  const firstYear = startYear ?? state.settings.year;
  const lastYear = Math.max(firstYear, endYear ?? firstYear);
  const startDate = startOfYear(firstYear);
  const endDate = endOfYear(lastYear);
  const balance = getLeaveBalance(state);
  const budget = Math.max(0, balance.remaining);
  const context = buildContext(state, startDate, endDate);
  const rejected = new Set(state.rejectedRecommendations);

  if (strategy === 'ANNUAL_PLAN') {
    const optimization = state.settings.optimization || {};
    const plan = optimizeAnnualPlan(context, {
      startDate,
      endDate,
      budget,
      priority: priority || optimization.priority,
      preferredMonths: preferredMonths ?? optimization.preferredMonths ?? [],
      preferredPeriods: preferredPeriods ?? optimization.preferredPeriods ?? [],
    });
    const periods = toRecommendationItems(plan.periods, context, { rejected });
    return { strategy, plan: { ...plan, periods }, items: periods };
  }

  if (strategy === 'MAX_EFFICIENCY') {
    const result = findMaximumEfficiency(context, { startDate, endDate, budget, limit: 20 });
    const items = toRecommendationItems(
      rankRecommendations(result.allCandidates, { sortBy: sortBy || RecommendationSort.HIGHEST_EFFICIENCY, limit }),
      context,
      { rejected },
    );
    const zeroLeave = toRecommendationItems(result.zeroLeavePeriods, context, { rejected });
    return { strategy, items, zeroLeavePeriods: zeroLeave };
  }

  const result = findMaximumConsecutiveDays(context, { startDate, endDate, budget, limit: 20 });
  const items = toRecommendationItems(
    rankRecommendations(result.allCandidates, { sortBy: sortBy || RecommendationSort.LONGEST, limit }),
    context,
    { rejected },
  );
  const zeroLeave = toRecommendationItems(result.zeroLeavePeriods, context, { rejected });
  return { strategy, items, zeroLeavePeriods: zeroLeave };
}

/** Calculator mode 1: desired days off. */
export function calculateDesired(state, desiredDays, options = {}) {
  const year = state.settings.year;
  const { startDate, endDate } = getYearRange(year);
  const balance = getLeaveBalance(state);
  const context = buildContext(state, startDate, endDate);
  const result = calculateDesiredDaysOff(desiredDays, context, {
    startDate,
    endDate,
    maxBudget: options.maxBudget ?? Math.max(balance.remaining, 0),
    preferredMonth: options.preferredMonth || null,
    preferredStartDate: options.preferredStartDate || null,
  });
  if (result.best) result.best = attachDetails(result.best, context);
  result.alternatives = result.alternatives.map((candidate) => attachDetails(candidate, context));
  return result;
}

/** Calculator mode 2: available leave budget. */
export function calculateBudget(state, budget, options = {}) {
  const year = state.settings.year;
  const { startDate, endDate } = getYearRange(year);
  const context = buildContext(state, startDate, endDate);
  const result = calculateAvailableBudget(budget, context, {
    startDate,
    endDate,
    preferredMonth: options.preferredMonth || null,
  });
  if (result.best) result.best = attachDetails(result.best, context);
  result.alternatives = result.alternatives.map((candidate) => attachDetails(candidate, context));
  return result;
}

/** Analyze an arbitrary period for the calendar range preview. */
export function previewPeriod(state, startISO, endISO) {
  const context = buildContext(state, startISO, endISO);
  return calculatePeriod(startISO, endISO, context);
}

/**
 * Dashboard data: balances, best period, upcoming opportunities, annual
 * overview per month and booking efficiency. All values are calculated from
 * real application state.
 * @param {Object} state
 * @param {string} todayISO
 */
export function getDashboardData(state, todayISO) {
  const year = state.settings.year;
  const { startDate, endDate } = getYearRange(year);
  const balance = getLeaveBalance(state);
  const context = buildContext(state, startDate, endDate);
  const holidays = resolveHolidaysForYear(state.settings.country, year, {
    ...state.settings,
    customHolidays: state.customHolidays,
  });

  const consecutive = findMaximumConsecutiveDays(context, { startDate, endDate, budget: Math.max(0, balance.remaining) });
  const bestPeriod = consecutive.best ? attachDetails(consecutive.best, context) : null;

  const efficiencyResult = findMaximumEfficiency(context, { startDate, endDate, budget: Math.max(0, balance.remaining), limit: 10 });
  const upcoming = toRecommendationItems(
    efficiencyResult.allCandidates.filter((candidate) => candidate.startDate >= todayISO),
    context,
  )
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 3);

  const monthly = [];
  for (let month = 1; month <= 12; month += 1) {
    const monthStart = `${year}-${String(month).padStart(2, '0')}-01`;
    const monthEnd = `${year}-${String(month).padStart(2, '0')}-${String(
      new Date(Date.UTC(year, month, 0)).getUTCDate(),
    ).padStart(2, '0')}`;
    let bookedLeave = 0;
    let holidayCount = 0;
    let freeDays = 0;
    let days = 0;
    for (const date of eachDayInRange(monthStart, monthEnd)) {
      const info = getDayInfo(date, context);
      days += 1;
      bookedLeave += info.bookedLeaveUsed;
      if (info.isNonWorkingHoliday) holidayCount += 1;
      if (info.isFree) freeDays += 1;
    }
    monthly.push({ month, year, bookedLeave: round2(bookedLeave), holidays: holidayCount, freeDays, days });
  }

  let efficiencyDaysOff = 0;
  let efficiencyLeave = 0;
  const monthsWithLeave = new Set();
  for (const booking of state.bookings) {
    const analysis = calculatePeriod(booking.startDate, booking.endDate, context);
    if (analysis.bookedLeaveValue > 0) {
      efficiencyDaysOff += analysis.totalDays;
      efficiencyLeave += analysis.bookedLeaveValue;
      monthsWithLeave.add(getMonth(booking.startDate));
    }
  }

  return {
    balance,
    configuredHolidays: holidays.length,
    bestPeriod,
    upcoming,
    monthly,
    efficiency: efficiencyLeave > 0 ? round2(efficiencyDaysOff / efficiencyLeave) : null,
    totalFreeDaysFromBookings: efficiencyDaysOff,
    monthsWithLeave: monthsWithLeave.size,
  };
}
