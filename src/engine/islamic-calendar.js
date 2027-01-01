import { addDays, getYear, startOfYear } from './date-utils.js';

let formatter;
const dateCache = new Map();

function getFormatter() {
  if (formatter) return formatter;
  if (typeof Intl === 'undefined' || typeof Intl.DateTimeFormat !== 'function') {
    throw new Error('Islamic calendar calculations require Intl.DateTimeFormat');
  }
  let candidate;
  try {
    candidate = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      timeZone: 'UTC',
    });
  } catch {
    throw new Error('Islamic calendar calculations require islamic-umalqura support');
  }
  if (!candidate.resolvedOptions().calendar.includes('islamic')) {
    throw new Error('Islamic calendar calculations require islamic-umalqura support');
  }
  formatter = candidate;
  return formatter;
}

function getIslamicParts(iso) {
  const parts = getFormatter().formatToParts(new Date(`${iso}T00:00:00.000Z`));
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return { month: Number(values.month), day: Number(values.day) };
}

export function getGregorianDatesForIslamicDate(year, month, day) {
  const key = `${year}-${month}-${day}`;
  if (dateCache.has(key)) return dateCache.get(key);
  const matches = [];
  for (let iso = startOfYear(year); getYear(iso) === year; iso = addDays(iso, 1)) {
    const parts = getIslamicParts(iso);
    if (parts.month === month && parts.day === day) matches.push(iso);
  }
  dateCache.set(key, matches);
  return matches;
}
