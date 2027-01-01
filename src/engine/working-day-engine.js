/**
 * Working-day engine.
 *
 * Determines the status of every date from a normalized context:
 * - working schedule (which ISO weekdays are worked),
 * - resolved holidays (official + configured non-working),
 * - custom non-working days,
 * - existing vacation bookings (full or half day),
 * - recommended leave days.
 *
 * Precedence model (highest first):
 *   BOOKED_LEAVE > RECOMMENDED_LEAVE > CUSTOM_NON_WORKING_DAY >
 *   NON_WORKING_HOLIDAY > PUBLIC_HOLIDAY > WEEKEND > WORKING_DAY
 *
 * Leave is only consumed on scheduled working days. A public holiday on a
 * weekend never counts as an additional weekday off, and a day is never
 * charged twice (holiday + booking overlap is resolved by the leave formula).
 */

import { getISOWeekday, isWeekend, eachDayInRange, daysInMonth, getYear, getMonth } from './date-utils.js';

export const DayStatus = Object.freeze({
  WORKING_DAY: 'WORKING_DAY',
  WEEKEND: 'WEEKEND',
  PUBLIC_HOLIDAY: 'PUBLIC_HOLIDAY',
  NON_WORKING_HOLIDAY: 'NON_WORKING_HOLIDAY',
  CUSTOM_NON_WORKING_DAY: 'CUSTOM_NON_WORKING_DAY',
  BOOKED_LEAVE: 'BOOKED_LEAVE',
  RECOMMENDED_LEAVE: 'RECOMMENDED_LEAVE',
});

export const BookingType = Object.freeze({
  FULL: 'FULL',
  HALF_AM: 'HALF_AM',
  HALF_PM: 'HALF_PM',
});

/** Leave value of a booking type: full day = 1, half day = 0.5. */
export function bookingPortion(type) {
  return type === BookingType.FULL ? 1 : 0.5;
}

/**
 * Normalized calculation context. Engines depend only on this shape, never on
 * UI components, translations or country-specific rules.
 *
 * @typedef {Object} DayContext
 * @property {number[]} workingDays ISO weekdays the user works (1 = Monday).
 * @property {Map<string, Object[]>} holidaysByDate resolved holidays per ISO date.
 * @property {Set<string>} customNonWorkingDays ISO dates marked as non-working.
 * @property {Map<string, {type: string}>} bookingsByDate booking portion per ISO date.
 * @property {Set<string>} [recommendedDays] ISO dates recommended as leave.
 */

/**
 * @param {Object} [options]
 * @returns {DayContext}
 */
export function createDayContext({
  workingDays = [1, 2, 3, 4, 5],
  holidaysByDate = new Map(),
  customNonWorkingDays = new Set(),
  bookingsByDate = new Map(),
  recommendedDays = new Set(),
} = {}) {
  return { workingDays, holidaysByDate, customNonWorkingDays, bookingsByDate, recommendedDays };
}

/**
 * Merge two booking types on the same date. Identical types do not add
 * extra leave (a duplicate morning booking stays a half day); complementary
 * half days (morning + afternoon) combine into a full day; a full day always
 * wins.
 */
function mergeBookingTypes(existing, incoming) {
  if (existing === incoming) return existing;
  return BookingType.FULL;
}

/**
 * Expand bookings into a per-date map. Each date in a booking range receives
 * the booking's leave portion; overlapping bookings are merged.
 * @param {Array<{id?: string, startDate: string, endDate: string, type?: string}>} bookings
 * @returns {Map<string, {type: string, bookingId?: string}>}
 */
export function expandBookings(bookings) {
  const map = new Map();
  for (const booking of bookings) {
    const type = booking.type || BookingType.FULL;
    for (const date of eachDayInRange(booking.startDate, booking.endDate)) {
      const existing = map.get(date);
      map.set(date, {
        type: existing ? mergeBookingTypes(existing.type, type) : type,
        bookingId: booking.id || existing?.bookingId,
      });
    }
  }
  return map;
}

/**
 * Determine the full status of a single date.
 * @param {string} iso ISO date
 * @param {DayContext} context
 * @returns {Object} day information
 */
export function getDayInfo(iso, context) {
  const weekday = getISOWeekday(iso);
  const weekend = isWeekend(iso); // calendar Saturday/Sunday
  const isScheduledWorkingDay = context.workingDays.includes(weekday);
  const holidays = context.holidaysByDate.get(iso) || [];
  const holiday = holidays.find((h) => h.isNonWorking) || holidays[0] || null;
  const holidayNonWorking = holidays.some((h) => h.isNonWorking);
  const custom = context.customNonWorkingDays.has(iso);
  const booking = context.bookingsByDate.get(iso) || null;
  const bookedPortion = booking ? bookingPortion(booking.type) : 0;
  const recommended = context.recommendedDays.has(iso);

  // A day is free when it is not a scheduled working day for this user, or
  // when a holiday/custom day/booking makes it free.
  const isFree = !isScheduledWorkingDay || holidayNonWorking || custom || bookedPortion >= 1;

  // Leave required to make this date fully free. Only scheduled working days
  // can consume leave; holidays/weekends/custom days never do.
  const leaveBase = isScheduledWorkingDay && !holidayNonWorking && !custom ? 1 : 0;
  const leaveRequired = Math.max(0, leaveBase - bookedPortion);
  // Leave actually consumed by the existing booking on this date.
  const bookedLeaveUsed = Math.min(bookedPortion, leaveBase);

  let status;
  if (bookedPortion > 0) {
    status = DayStatus.BOOKED_LEAVE;
  } else if (recommended) {
    status = DayStatus.RECOMMENDED_LEAVE;
  } else if (custom) {
    status = DayStatus.CUSTOM_NON_WORKING_DAY;
  } else if (holidayNonWorking) {
    status = DayStatus.NON_WORKING_HOLIDAY;
  } else if (holiday) {
    status = DayStatus.PUBLIC_HOLIDAY;
  } else if (!isScheduledWorkingDay) {
    // Calendar weekend or a regular weekly day off (e.g. part-time Friday).
    status = DayStatus.WEEKEND;
  } else {
    status = DayStatus.WORKING_DAY;
  }

  return {
    date: iso,
    weekday,
    isWeekend: weekend,
    isScheduledWorkingDay,
    holiday,
    hasOfficialHoliday: holidays.length > 0,
    isNonWorkingHoliday: holidayNonWorking,
    isCustomNonWorking: custom,
    booking,
    bookedPortion,
    bookedLeaveUsed,
    isRecommended: recommended,
    isFree,
    leaveRequired,
    status,
  };
}

/**
 * @param {number} year
 * @param {number} month 1-12
 * @param {DayContext} context
 * @returns {Object[]} day information for every day of the month
 */
export function getMonthDays(year, month, context) {
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const total = daysInMonth(year, month);
  const dates = [];
  for (let day = 1; day <= total; day += 1) {
    dates.push(`${start.slice(0, 8)}${String(day).padStart(2, '0')}`);
  }
  return dates.map((date) => getDayInfo(date, context));
}

/**
 * Analyze a period: how many days off, how much leave is required.
 * A day is never charged twice: leaveRequired already subtracts existing
 * bookings, holidays and custom non-working days.
 *
 * @param {string} startISO inclusive
 * @param {string} endISO inclusive
 * @param {DayContext} context
 * @returns {Object} period analysis
 */
export function analyzePeriod(startISO, endISO, context) {
  const dates = eachDayInRange(startISO, endISO);
  let weekendDays = 0;
  let officialHolidayDays = 0;
  let nonWorkingHolidayDays = 0;
  let customNonWorkingDays = 0;
  let bookedDays = 0;
  let bookedLeaveValue = 0;
  let scheduledWorkingDays = 0;
  let additionalLeaveDays = 0;
  const holidaysInPeriod = [];

  for (const date of dates) {
    const info = getDayInfo(date, context);
    if (info.isWeekend) weekendDays += 1;
    if (info.hasOfficialHoliday && info.isScheduledWorkingDay) officialHolidayDays += 1;
    if (info.isNonWorkingHoliday && info.isScheduledWorkingDay) nonWorkingHolidayDays += 1;
    if (info.isCustomNonWorking && info.isScheduledWorkingDay) customNonWorkingDays += 1;
    if (info.holiday) holidaysInPeriod.push(info.holiday);
    if (info.bookedPortion > 0) {
      bookedDays += 1;
    }
    bookedLeaveValue += info.bookedLeaveUsed;
    if (info.isScheduledWorkingDay) scheduledWorkingDays += 1;
    additionalLeaveDays += info.leaveRequired;
  }

  const totalDays = dates.length;
  return {
    startDate: startISO,
    endDate: endISO,
    totalDays,
    weekendDays,
    officialHolidayDays,
    nonWorkingHolidayDays,
    customNonWorkingDays,
    bookedDays,
    bookedLeaveValue,
    scheduledWorkingDays,
    additionalLeaveDays,
    holidaysInPeriod,
    // Once the additional leave is booked, every day in the period is free.
    daysOffAfterBooking: totalDays,
    zeroLeave: additionalLeaveDays === 0,
    efficiency: additionalLeaveDays > 0 ? totalDays / additionalLeaveDays : null,
  };
}

/**
 * Sum of additional leave days required in a range (fast path for searches).
 * @param {string} startISO
 * @param {string} endISO
 * @param {DayContext} context
 * @returns {number}
 */
export function countLeaveDays(startISO, endISO, context) {
  return analyzePeriod(startISO, endISO, context).additionalLeaveDays;
}

// Re-exported for consumers that build contexts per calendar year.
export { getYear, getMonth };
