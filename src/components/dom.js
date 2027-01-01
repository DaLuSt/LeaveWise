/**
 * DOM and formatting helpers shared by components.
 * Components render HTML strings; events are handled through delegation in
 * main.js using data-action / data-form / data-change attributes.
 */

import { DayStatus } from '../engine/working-day-engine.js';
import { formatDate, formatShortDate, formatNumber, getMonthName, getWeekdayNames } from '../i18n/locale-config.js';

/** Escape user-provided text before inserting it into HTML. */
export function esc(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
  );
}

/** Map a DayStatus to its legend translation key. */
export function statusLabelKey(status) {
  switch (status) {
    case DayStatus.WEEKEND:
      return 'calendar.legendWeekend';
    case DayStatus.PUBLIC_HOLIDAY:
      return 'calendar.legendPublicHoliday';
    case DayStatus.NON_WORKING_HOLIDAY:
      return 'calendar.legendNonWorkingHoliday';
    case DayStatus.BOOKED_LEAVE:
      return 'calendar.legendBookedLeave';
    case DayStatus.RECOMMENDED_LEAVE:
      return 'calendar.legendRecommendedLeave';
    case DayStatus.CUSTOM_NON_WORKING_DAY:
      return 'calendar.legendCustomDay';
    case DayStatus.WORKING_DAY:
    default:
      return 'calendar.legendWorkingDay';
  }
}

/** Trigger a client-side file download (JSON/CSV/ICS exports). */
export function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/** Bind formatting helpers to the active language for a component context. */
export function createFormatters(ctx) {
  const lang = () => ctx.lang;
  return {
    fmtDate: (iso, options) => formatDate(iso, lang(), options),
    fmtShort: (iso) => formatShortDate(iso, lang()),
    fmtNum: (value, options = {}) =>
      formatNumber(value, lang(), { maximumFractionDigits: 2, ...options }),
    monthName: (year, month, style = 'long') => getMonthName(year, month, lang(), style),
    weekdayNames: (firstDayOfWeek = 1, style = 'short') => getWeekdayNames(lang(), firstDayOfWeek, style),
    dateRange: (startISO, endISO) =>
      startISO === endISO
        ? formatDate(startISO, lang())
        : `${formatShortDate(startISO, lang())} – ${formatDate(endISO, lang())}`,
  };
}

/** Render a localized notification message, if one is queued in ctx.ui. */
export function renderMessage(ctx, key = 'message') {
  const message = ctx.ui[key];
  if (!message) return '';
  delete ctx.ui[key];
  const text = message.textKey ? ctx.t(message.textKey, message.params) : message.text;
  const type = message.type || 'success';
  const role = type === 'error' ? 'alert' : 'status';
  return `<div class="alert alert-${type}" role="${role}">${esc(text)}</div>`;
}

/** Queue a notification message for the next render. */
export function setMessage(ctx, key, textKey, params = {}, type = 'success') {
  ctx.ui[key] = { textKey, params, type };
}
