/**
 * Export service: CSV (bookings + leave summary) and iCalendar (ICS).
 * Download triggering happens in the UI layer; this module only builds strings.
 */

import { addDays, parseISODate } from '../engine/date-utils.js';
import { BookingType } from '../engine/working-day-engine.js';

function escapeCSV(value) {
  const text = String(value ?? '');
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function escapeICS(text) {
  return String(text ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function formatICSDate(iso) {
  return iso.replace(/-/g, '');
}

function formatICSTimestamp(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

/**
 * Build a CSV export of vacation bookings plus a total leave summary row.
 * @param {Object[]} bookings
 * @param {Object} labels translated labels {startDate, endDate, type, note, total, fullDay, halfAm, halfPm}
 * @returns {string} CSV content
 */
export function bookingsToCSV(bookings, labels) {
  const header = [labels.startDate, labels.endDate, labels.type, labels.note];
  const rows = [header.join(',')];
  let totalLeave = 0;
  for (const booking of bookings) {
    const typeLabel =
      booking.type === BookingType.HALF_AM
        ? labels.halfAm
        : booking.type === BookingType.HALF_PM
          ? labels.halfPm
          : labels.fullDay;
    rows.push(
      [booking.startDate, booking.endDate, typeLabel, booking.note || ''].map(escapeCSV).join(','),
    );
    const portion = booking.type === BookingType.FULL ? 1 : 0.5;
    const days = Math.round((parseISODate(booking.endDate) - parseISODate(booking.startDate)) / 86400000) + 1;
    totalLeave += days * portion;
  }
  rows.push([labels.total, '', `${totalLeave}`, ''].map(escapeCSV).join(','));
  return rows.join('\r\n');
}

/**
 * Build iCalendar content. All events are all-day events; DTEND is exclusive
 * as required by RFC 5545.
 * @param {Array<{id: string, startDate: string, endDate: string, summary: string, description?: string}>} events
 * @param {Date} [now] timestamp for DTSTAMP (defaults to current time)
 * @returns {string} ICS content
 */
export function buildICS(events, now = new Date()) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Holiday Optimizer//Vakantieplanner//NL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];
  for (const event of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${escapeICS(event.id)}@holiday-optimizer`,
      `DTSTAMP:${formatICSTimestamp(now)}`,
      `DTSTART;VALUE=DATE:${formatICSDate(event.startDate)}`,
      `DTEND;VALUE=DATE:${formatICSDate(addDays(event.endDate, 1))}`,
      `SUMMARY:${escapeICS(event.summary)}`,
    );
    if (event.description) {
      lines.push(`DESCRIPTION:${escapeICS(event.description)}`);
    }
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/**
 * Collect calendar events from application data.
 * @param {Object} input
 * @param {Object[]} input.bookings vacation bookings
 * @param {Object[]} input.holidays resolved holidays ({date, name})
 * @param {string[]} input.customNonWorkingDays ISO dates
 * @param {Object} labels {vacation, dayOff}
 * @returns {Array} events for buildICS
 */
export function collectCalendarEvents({ bookings = [], holidays = [], customNonWorkingDays = [] }, labels) {
  const events = [];
  for (const booking of bookings) {
    events.push({
      id: booking.id || `booking-${booking.startDate}`,
      startDate: booking.startDate,
      endDate: booking.endDate,
      summary: labels.vacation,
      description: booking.note || '',
    });
  }
  for (const holiday of holidays) {
    events.push({
      id: holiday.id || `holiday-${holiday.date}`,
      startDate: holiday.date,
      endDate: holiday.date,
      summary: holiday.name,
    });
  }
  for (const date of customNonWorkingDays) {
    events.push({
      id: `custom-${date}`,
      startDate: date,
      endDate: date,
      summary: labels.dayOff,
    });
  }
  return events;
}
