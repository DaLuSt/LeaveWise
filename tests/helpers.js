/**
 * Shared test helpers: build normalized day contexts deterministically.
 */

import { getDutchHolidays } from '../src/countries/nl/holidays.js';
import { indexHolidaysByDate } from '../src/engine/holiday-engine.js';
import { createDayContext, expandBookings } from '../src/engine/working-day-engine.js';
import { getYear, eachDayInRange } from '../src/engine/date-utils.js';

/**
 * Context with real Dutch holidays for the given range.
 * @param {Object} options
 * @returns {import('../src/engine/working-day-engine.js').DayContext}
 */
export function nlContext({
  startDate = '2025-01-01',
  endDate = '2025-12-31',
  workingDays = [1, 2, 3, 4, 5],
  settings = {},
  bookings = [],
  customNonWorkingDays = [],
  recommendedDays = [],
} = {}) {
  const holidays = [];
  for (let year = getYear(startDate); year <= getYear(endDate); year += 1) {
    holidays.push(...getDutchHolidays(year, settings));
  }
  return createDayContext({
    workingDays,
    holidaysByDate: indexHolidaysByDate(holidays),
    customNonWorkingDays: new Set(customNonWorkingDays),
    bookingsByDate: expandBookings(bookings),
    recommendedDays: new Set(recommendedDays),
  });
}

/**
 * Synthetic context without country holidays (full control for exact tests).
 */
export function syntheticContext({
  startDate = '2025-01-06',
  endDate = '2025-01-19',
  workingDays = [1, 2, 3, 4, 5],
  workHoursByWeekday = null,
  holidays = [],
  bookings = [],
  customNonWorkingDays = [],
  recommendedDays = [],
} = {}) {
  return createDayContext({
    workingDays,
    workHoursByWeekday,
    holidaysByDate: indexHolidaysByDate(holidays),
    customNonWorkingDays: new Set(customNonWorkingDays),
    bookingsByDate: expandBookings(bookings, { workHoursByWeekday }),
    recommendedDays: new Set(recommendedDays),
  });
}

/** Holiday definition helper for synthetic contexts. */
export function holiday(overrides) {
  return {
    id: 'test-holiday',
    countryCode: 'NL',
    nameKey: 'holidays.nieuwjaarsdag',
    year: 2025,
    category: 'NATIONAL',
    official: true,
    regions: ['*'],
    defaultNonWorking: true,
    isNonWorking: true,
    ...overrides,
  };
}

export { eachDayInRange };
