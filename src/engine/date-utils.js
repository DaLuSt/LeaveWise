/**
 * Date utilities based on ISO date-only strings (YYYY-MM-DD).
 *
 * All arithmetic is performed on UTC milliseconds to avoid timezone and
 * daylight-saving related calculation errors. Domain dates are always
 * date-only strings; no locale-dependent parsing is used anywhere.
 */

const DAY_MS = 86400000;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** @param {Date} date @returns {string} ISO date-only string (UTC) */
export function toISODate(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parse an ISO date-only string to a Date at UTC midnight.
 * @param {string} iso
 * @returns {Date}
 * @throws {Error} when the string is not a valid calendar date
 */
export function parseISODate(iso) {
  if (typeof iso !== 'string') {
    throw new Error(`Invalid ISO date: ${iso}`);
  }
  const match = ISO_DATE_RE.exec(iso);
  if (!match) {
    throw new Error(`Invalid ISO date format: ${iso}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error(`Invalid calendar date: ${iso}`);
  }
  return date;
}

/** @param {string} iso @returns {boolean} */
export function isValidISODate(iso) {
  try {
    parseISODate(iso);
    return true;
  } catch {
    return false;
  }
}

/** @param {string} iso @returns {number} UTC milliseconds at midnight */
export function toEpochDay(iso) {
  return parseISODate(iso).getTime();
}

/** @param {number} epoch @returns {string} */
function fromEpochDay(epoch) {
  return toISODate(new Date(epoch));
}

/**
 * Add (or subtract) days from an ISO date.
 * @param {string} iso
 * @param {number} days
 * @returns {string}
 */
export function addDays(iso, days) {
  return fromEpochDay(toEpochDay(iso) + days * DAY_MS);
}

/**
 * Difference in whole days: b - a.
 * @param {string} a ISO date
 * @param {string} b ISO date
 * @returns {number}
 */
export function diffInDays(a, b) {
  return Math.round((toEpochDay(b) - toEpochDay(a)) / DAY_MS);
}

/** @returns {-1|0|1} */
export function compareDates(a, b) {
  const diff = toEpochDay(a) - toEpochDay(b);
  return diff < 0 ? -1 : diff > 0 ? 1 : 0;
}

export function isBefore(a, b) {
  return compareDates(a, b) < 0;
}

export function isAfter(a, b) {
  return compareDates(a, b) > 0;
}

export function isEqual(a, b) {
  return compareDates(a, b) === 0;
}

/**
 * Weekday of an ISO date, JS convention: 0 = Sunday ... 6 = Saturday.
 * @param {string} iso
 * @returns {number}
 */
export function getWeekday(iso) {
  return parseISODate(iso).getUTCDay();
}

/**
 * ISO 8601 weekday: 1 = Monday ... 7 = Sunday.
 * @param {string} iso
 * @returns {number}
 */
export function getISOWeekday(iso) {
  const day = getWeekday(iso);
  return day === 0 ? 7 : day;
}

/** @param {string} iso @returns {number} calendar year */
export function getYear(iso) {
  return Number(iso.slice(0, 4));
}

/** @param {string} iso @returns {number} calendar month 1-12 */
export function getMonth(iso) {
  return Number(iso.slice(5, 7));
}

/** @param {string} iso @returns {number} day of month 1-31 */
export function getDayOfMonth(iso) {
  return Number(iso.slice(8, 10));
}

/** @param {number} year @returns {string} first day of the year */
export function startOfYear(year) {
  return `${year}-01-01`;
}

/** @param {number} year @returns {string} last day of the year */
export function endOfYear(year) {
  return `${year}-12-31`;
}

/** @param {number} year @returns {boolean} */
export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** @param {number} year @param {number} month 1-12 @returns {number} */
export function daysInMonth(year, month) {
  if (month === 2) {
    return isLeapYear(year) ? 29 : 28;
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

/**
 * Inclusive list of ISO dates from start to end.
 * @param {string} startISO
 * @param {string} endISO
 * @returns {string[]}
 */
export function eachDayInRange(startISO, endISO) {
  const total = diffInDays(startISO, endISO);
  if (total < 0) {
    throw new Error(`Range end ${endISO} is before start ${startISO}`);
  }
  const days = [];
  for (let i = 0; i <= total; i += 1) {
    days.push(addDays(startISO, i));
  }
  return days;
}

/**
 * Whether the date is a weekend day. Saturday/Sunday by default;
 * a custom weekend can be defined through weekendWeekdays (ISO weekdays).
 * @param {string} iso
 * @param {number[]} [weekendWeekdays=[6,7]] ISO weekdays counted as weekend
 * @returns {boolean}
 */
export function isWeekend(iso, weekendWeekdays = [6, 7]) {
  return weekendWeekdays.includes(getISOWeekday(iso));
}

/**
 * First day of the week containing the given date.
 * @param {string} iso
 * @param {number} firstDayOfWeek ISO weekday (1 = Monday default)
 * @returns {string}
 */
export function startOfWeek(iso, firstDayOfWeek = 1) {
  const weekday = getISOWeekday(iso);
  const offset = (weekday - firstDayOfWeek + 7) % 7;
  return addDays(iso, -offset);
}

/**
 * ISO 8601 week number.
 * @param {string} iso
 * @returns {number}
 */
export function getWeekNumber(iso) {
  const date = parseISODate(iso);
  const weekday = date.getUTCDay() || 7; // Monday = 1 ... Sunday = 7
  date.setUTCDate(date.getUTCDate() + 4 - weekday); // nearest Thursday
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return Math.ceil(((date - yearStart) / DAY_MS + 1) / 7);
}

/**
 * Clamp a date into the inclusive range [min, max].
 * @param {string} iso
 * @param {string} minISO
 * @param {string} maxISO
 * @returns {string}
 */
export function clampDate(iso, minISO, maxISO) {
  if (isBefore(iso, minISO)) return minISO;
  if (isAfter(iso, maxISO)) return maxISO;
  return iso;
}

/** @param {number} year @param {number} month 1-12 @returns {string[]} all ISO dates of the month */
export function eachDayOfMonth(year, month) {
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const total = daysInMonth(year, month);
  const days = [];
  for (let d = 1; d <= total; d += 1) {
    days.push(`${start.slice(0, 8)}${String(d).padStart(2, '0')}`);
  }
  return days;
}

/** @param {string} iso @returns {number} quarter 1-4 */
export function getQuarter(iso) {
  return Math.ceil(getMonth(iso) / 3);
}
