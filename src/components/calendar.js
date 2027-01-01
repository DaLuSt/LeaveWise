/**
 * Interactive yearly calendar.
 *
 * Full-year overview with week numbers, localized weekday and month names,
 * holiday labels, weekend highlighting, booking and recommendation indicators,
 * range selection with leave-cost preview, booking management and filters.
 * All controls are keyboard accessible buttons with ARIA labels.
 */

import {
  getMonthDays,
  getDayInfo,
  DayStatus,
  BookingType,
} from '../engine/working-day-engine.js';
import { buildContext, previewPeriod } from '../services/planning-service.js';
import { addBooking, updateBooking, removeBooking, addCustomNonWorkingDay } from '../app/state.js';
import { startOfYear, endOfYear, getDayOfMonth, startOfWeek, getWeekNumber } from '../engine/date-utils.js';
import { validateBookingInput } from '../services/import-service.js';
import { esc, renderMessage, setMessage, statusLabelKey } from './dom.js';

const STATUS_CLASS = {
  [DayStatus.WORKING_DAY]: 'work',
  [DayStatus.WEEKEND]: 'weekend',
  [DayStatus.PUBLIC_HOLIDAY]: 'holiday-official',
  [DayStatus.NON_WORKING_HOLIDAY]: 'holiday-free',
  [DayStatus.BOOKED_LEAVE]: 'booked',
  [DayStatus.RECOMMENDED_LEAVE]: 'recommended',
  [DayStatus.CUSTOM_NON_WORKING_DAY]: 'custom',
};

const STATUS_MARKER = {
  [DayStatus.WORKING_DAY]: '',
  [DayStatus.WEEKEND]: '–',
  [DayStatus.PUBLIC_HOLIDAY]: '◆',
  [DayStatus.NON_WORKING_HOLIDAY]: '●',
  [DayStatus.BOOKED_LEAVE]: '✓',
  [DayStatus.RECOMMENDED_LEAVE]: '★',
  [DayStatus.CUSTOM_NON_WORKING_DAY]: '+',
};

function ensureUi(ctx) {
  if (!ctx.ui.calendar) {
    ctx.ui.calendar = {
      year: ctx.state.settings.year,
      rangeStart: null,
      rangeEnd: null,
      selectedDate: null,
      filters: { holidays: true, weekends: true, bookings: true, recommended: true, custom: true },
      bookingDraft: null,
      error: null,
    };
  }
  return ctx.ui.calendar;
}

function getContext(ctx, ui) {
  return buildContext(ctx.state, startOfYear(ui.year), endOfYear(ui.year));
}

function holidayName(ctx, holiday) {
  return holiday.nameKey ? ctx.t(holiday.nameKey) : holiday.name;
}

function renderDayCell(ctx, ui, info) {
  const statusClass = STATUS_CLASS[info.status] || 'work';
  const marker = STATUS_MARKER[info.status] || '';
  const inRange =
    ui.rangeStart && ui.rangeEnd && info.date >= ui.rangeStart && info.date <= ui.rangeEnd;
  const isStart = info.date === ui.rangeStart;
  const isEnd = info.date === ui.rangeEnd;
  const classes = [
    'day',
    `day-${statusClass}`,
    inRange ? 'in-range' : '',
    isStart ? 'range-start' : '',
    isEnd ? 'range-end' : '',
    info.date === ui.selectedDate ? 'selected' : '',
    info.date === ctx.todayISO ? 'today' : '',
  ]
    .filter(Boolean)
    .join(' ');

  let visibleMarker = marker;
  if (info.status === DayStatus.PUBLIC_HOLIDAY || info.status === DayStatus.NON_WORKING_HOLIDAY) {
    if (!ui.filters.holidays) visibleMarker = '';
  } else if (info.status === DayStatus.WEEKEND && !ui.filters.weekends) {
    visibleMarker = '';
  } else if (info.status === DayStatus.BOOKED_LEAVE && !ui.filters.bookings) {
    visibleMarker = '';
  } else if (info.status === DayStatus.RECOMMENDED_LEAVE && !ui.filters.recommended) {
    visibleMarker = '';
  } else if (info.status === DayStatus.CUSTOM_NON_WORKING_DAY && !ui.filters.custom) {
    visibleMarker = '';
  }

  const holidayLabel = info.holiday ? `, ${holidayName(ctx, info.holiday)}` : '';
  const ariaLabel = `${ctx.fmtDate(info.date)}: ${ctx.t(statusLabelKey(info.status))}${holidayLabel}`;
  return `<td class="day-cell">
    <button type="button" class="${classes}" data-action="calendar-select-day" data-date="${info.date}"
      aria-pressed="${info.date === ui.selectedDate}" aria-label="${esc(ariaLabel)}">
      <span class="day-number">${getDayOfMonth(info.date)}</span>
      <span class="day-marker" aria-hidden="true">${visibleMarker}</span>
    </button>
  </td>`;
}

function renderMonth(ctx, ui, context, year, month) {
  const dayInfos = getMonthDays(year, month, context);
  const offset = (dayInfos[0].weekday - 1 + 7) % 7; // weeks start on Monday
  const cells = [...Array(offset).fill(null), ...dayInfos];
  while (cells.length % 7 !== 0) cells.push(null);
  const rows = [];
  for (let i = 0; i < cells.length; i += 7) {
    const row = cells.slice(i, i + 7);
    const firstReal = row.find(Boolean);
    const weekNumber = getWeekNumber(startOfWeek(firstReal.date, 1));
    rows.push(`<tr>
      <th class="week-number" scope="row">${weekNumber}</th>
      ${row.map((info) => (info ? renderDayCell(ctx, ui, info) : '<td class="day-cell day-empty"></td>')).join('')}
    </tr>`);
  }
  const weekdayHeader = ctx
    .weekdayNames(1, 'short')
    .map((name) => `<th scope="col" abbr="${esc(name)}">${esc(name)}</th>`)
    .join('');
  return `<section class="month" aria-label="${esc(ctx.monthName(year, month))} ${year}">
    <h3 class="month-title">${esc(ctx.monthName(year, month))}</h3>
    <div class="table-wrapper">
      <table class="month-table">
        <thead><tr><th class="week-number" scope="col"><span class="visually-hidden">${esc(ctx.t('calendar.weekNumber'))}</span>wk</th>${weekdayHeader}</tr></thead>
        <tbody>${rows.join('')}</tbody>
      </table>
    </div>
  </section>`;
}

function renderLegend(ctx) {
  const items = [
    [DayStatus.WORKING_DAY, ''],
    [DayStatus.WEEKEND, '–'],
    [DayStatus.PUBLIC_HOLIDAY, '◆'],
    [DayStatus.NON_WORKING_HOLIDAY, '●'],
    [DayStatus.BOOKED_LEAVE, '✓'],
    [DayStatus.RECOMMENDED_LEAVE, '★'],
    [DayStatus.CUSTOM_NON_WORKING_DAY, '+'],
  ];
  return `<div class="legend" aria-label="${esc(ctx.t('calendar.legend'))}">
    ${items
      .map(([status, marker]) => {
        const statusClass = STATUS_CLASS[status];
        return `<span class="legend-item">
          <span class="day day-${statusClass} legend-swatch" aria-hidden="true"><span class="day-marker">${marker}</span></span>
          ${esc(ctx.t(statusLabelKey(status)))}
        </span>`;
      })
      .join('')}
  </div>`;
}

function renderFilters(ctx, ui) {
  const filters = [
    ['holidays', 'calendar.showHolidays'],
    ['weekends', 'calendar.showWeekends'],
    ['bookings', 'calendar.showBookings'],
    ['recommended', 'calendar.showRecommended'],
    ['custom', 'calendar.showCustom'],
  ];
  return `<fieldset class="filters">
    <legend>${esc(ctx.t('calendar.filterEvents'))}</legend>
    ${filters
      .map(
        ([key, labelKey]) => `<label class="checkbox-label">
          <input type="checkbox" data-change="calendar-filter" data-filter="${key}" ${ui.filters[key] ? 'checked' : ''} />
          ${esc(ctx.t(labelKey))}
        </label>`,
      )
      .join('')}
  </fieldset>`;
}

function renderDayDetails(ctx, ui, context) {
  if (!ui.selectedDate) {
    return `<p class="muted">${esc(ctx.t('calendar.noDaySelected'))}</p>`;
  }
  const info = getDayInfo(ui.selectedDate, context);
  const holidayNames = (context.holidaysByDate.get(ui.selectedDate) || []).map((holiday) =>
    esc(holidayName(ctx, holiday)),
  );
  const booking = info.booking
    ? ctx.state.bookings.find((entry) => entry.id === info.booking.bookingId)
    : null;
  const bookingLabel = booking
    ? booking.hours !== undefined && booking.hours !== null
      ? `${booking.hours} ${ctx.t('common.hours')}`
      : ctx.t(`common.${booking.type === BookingType.FULL ? 'fullDay' : 'halfDay'}`)
    : null;
  return `<div class="day-details">
    <h3>${esc(ctx.fmtDate(ui.selectedDate))}</h3>
    <p><span class="badge badge-${STATUS_CLASS[info.status]}">${esc(ctx.t(statusLabelKey(info.status)))}</span></p>
    ${holidayNames.length > 0 ? `<p>${holidayNames.join(', ')}</p>` : ''}
    ${booking ? `<p>${esc(ctx.t('calendar.existingBooking'))}: ${esc(booking.note || bookingLabel)}</p>` : ''}
    <div class="button-row">
      <button type="button" class="button" data-action="calendar-add-booking">${esc(ctx.t('calendar.addBooking'))}</button>
      ${!booking ? `<button type="button" class="button" data-action="calendar-book-half" data-type="${BookingType.HALF_AM}">${esc(ctx.t('calendar.bookMorning'))}</button>
      <button type="button" class="button" data-action="calendar-book-half" data-type="${BookingType.HALF_PM}">${esc(ctx.t('calendar.bookAfternoon'))}</button>` : ''}
      ${booking ? `<button type="button" class="button" data-action="calendar-edit-booking" data-id="${esc(booking.id)}">${esc(ctx.t('calendar.editBooking'))}</button>
      <button type="button" class="button button-danger" data-action="calendar-remove-booking" data-id="${esc(booking.id)}">${esc(ctx.t('calendar.removeBooking'))}</button>` : ''}
      <button type="button" class="button" data-action="calendar-add-custom-day">${esc(ctx.t('settings.addCustomNonWorkingDay'))}</button>
    </div>
  </div>`;
}

function renderRangePreview(ctx, ui, state) {
  if (!ui.rangeStart || !ui.rangeEnd) return '';
  const preview = previewPeriod(state, ui.rangeStart, ui.rangeEnd);
  return `<div class="range-preview card" aria-live="polite">
    <h3>${esc(ctx.t('calendar.rangePreview'))}: ${esc(ctx.dateRange(ui.rangeStart, ui.rangeEnd))}</h3>
    <dl class="definition-list">
      <div><dt>${esc(ctx.t('calendar.daysOff'))}</dt><dd>${esc(ctx.fmtNum(preview.totalDays))}</dd></div>
      <div><dt>${esc(ctx.t('calendar.previewLeaveCost'))}</dt><dd>${esc(ctx.fmtNum(preview.additionalLeaveDays))}</dd></div>
      <div><dt>${esc(ctx.t('calculator.includedWeekends'))}</dt><dd>${esc(ctx.fmtNum(preview.weekendDays))}</dd></div>
      <div><dt>${esc(ctx.t('calculator.includedHolidays'))}</dt><dd>${esc((preview.holidaysInPeriod || []).map((holiday) => holidayName(ctx, holiday)).join(', ') || ctx.t('common.none'))}</dd></div>
    </dl>
    <div class="button-row">
      <button type="button" class="button button-primary" data-action="calendar-book-selection">${esc(ctx.t('calendar.bookSelection'))}</button>
      <button type="button" class="button" data-action="calendar-clear-selection">${esc(ctx.t('calendar.clearSelection'))}</button>
    </div>
  </div>`;
}

function renderBookingForm(ctx, ui) {
  if (!ui.bookingDraft) return '';
  const draft = ui.bookingDraft;
  const typeOptions = [
    [BookingType.FULL, 'common.fullDay'],
    [BookingType.HALF_AM, 'common.morning'],
    [BookingType.HALF_PM, 'common.afternoon'],
  ]
    .map(([value, labelKey]) => `<option value="${value}" ${draft.type === value ? 'selected' : ''}>${esc(ctx.t(labelKey))}</option>`)
    .join('');
  const errorAttrs = ui.error ? ' aria-describedby="booking-error" aria-invalid="true"' : '';
  return `<form class="card form-card" data-form="booking" aria-label="${esc(ctx.t('calendar.addBooking'))}">
    <h3>${draft.id ? esc(ctx.t('calendar.editBooking')) : esc(ctx.t('calendar.addBooking'))}</h3>
    ${ui.error ? `<div class="alert alert-error" role="alert" id="booking-error">${esc(ctx.t(ui.error))}</div>` : ''}
    <input type="hidden" name="bookingId" value="${esc(draft.id || '')}" />
    <div class="form-grid">
      <label>${esc(ctx.t('common.startDate'))}
        <input type="date" name="startDate" required value="${esc(draft.startDate)}"${errorAttrs} />
      </label>
      <label>${esc(ctx.t('common.endDate'))}
        <input type="date" name="endDate" required value="${esc(draft.endDate)}"${errorAttrs} />
      </label>
      <label>${esc(ctx.t('calendar.bookingType'))}
        <select name="type">${typeOptions}</select>
      </label>
      <label>${esc(ctx.t('calendar.bookingNote'))} (${esc(ctx.t('common.optional'))})
        <input type="text" name="note" value="${esc(draft.note || '')}" />
      </label>
      <label>${esc(ctx.t('common.hours'))} (${esc(ctx.t('common.optional'))})
        <input type="number" name="hours" min="0" step="0.5" value="${draft.hours !== undefined && draft.hours !== null ? esc(draft.hours) : ''}" />
      </label>
    </div>
    <div class="button-row">
      <button type="submit" class="button button-primary">${esc(ctx.t('calendar.saveBooking'))}</button>
      <button type="button" class="button" data-action="calendar-cancel-booking">${esc(ctx.t('common.cancel'))}</button>
    </div>
  </form>`;
}

/** @returns {string} calendar HTML */
export function render(ctx) {
  const ui = ensureUi(ctx);
  const state = ctx.state;
  const context = getContext(ctx, ui);
  const months = [];
  for (let month = 1; month <= 12; month += 1) {
    months.push(renderMonth(ctx, ui, context, ui.year, month));
  }
  return `
    <div class="page-heading">
      <h1>${esc(ctx.t('calendar.title'))}</h1>
    </div>
    ${renderMessage(ctx)}
    <div class="calendar-toolbar">
      <div class="button-row">
        <button type="button" class="button" data-action="calendar-prev-year" aria-label="${esc(ctx.t('calendar.prevYear'))}">‹ ${esc(ui.year - 1)}</button>
        <h2 class="year-title">${ui.year}</h2>
        <button type="button" class="button" data-action="calendar-next-year" aria-label="${esc(ctx.t('calendar.nextYear'))}">${esc(ui.year + 1)} ›</button>
        <button type="button" class="button" data-action="calendar-today">${esc(ctx.t('calendar.goToToday'))}</button>
      </div>
      ${renderFilters(ctx, ui)}
    </div>
    <p class="muted small">${esc(ctx.t('calendar.selectRangeHint'))}</p>
    ${renderLegend(ctx)}
    <div class="calendar-layout">
      <div class="year-grid">${months.join('')}</div>
      <aside class="calendar-sidebar">
        <section class="card">
          <h3>${esc(ctx.t('calendar.dayDetails'))}</h3>
          ${renderDayDetails(ctx, ui, context)}
        </section>
        ${renderRangePreview(ctx, ui, state)}
        ${renderBookingForm(ctx, ui)}
      </aside>
    </div>`;
}

export const actions = {
  'calendar-prev-year'(ctx) {
    const ui = ensureUi(ctx);
    ui.year -= 1;
    ui.rangeStart = null;
    ui.rangeEnd = null;
    ctx.rerender();
  },
  'calendar-next-year'(ctx) {
    const ui = ensureUi(ctx);
    ui.year += 1;
    ui.rangeStart = null;
    ui.rangeEnd = null;
    ctx.rerender();
  },
  'calendar-today'(ctx) {
    const ui = ensureUi(ctx);
    ui.year = Number(ctx.todayISO.slice(0, 4));
    ui.selectedDate = ctx.todayISO;
    ui.rangeStart = null;
    ui.rangeEnd = null;
    ctx.rerender();
  },
  'calendar-select-day'(ctx, dataset) {
    const ui = ensureUi(ctx);
    const date = dataset.date;
    ui.selectedDate = date;
    if (!ui.rangeStart || (ui.rangeStart && ui.rangeEnd)) {
      ui.rangeStart = date;
      ui.rangeEnd = null;
    } else if (date < ui.rangeStart) {
      ui.rangeEnd = ui.rangeStart;
      ui.rangeStart = date;
    } else {
      ui.rangeEnd = date;
    }
    ctx.rerender();
  },
  'calendar-clear-selection'(ctx) {
    const ui = ensureUi(ctx);
    ui.rangeStart = null;
    ui.rangeEnd = null;
    ctx.rerender();
  },
  'calendar-add-booking'(ctx) {
    const ui = ensureUi(ctx);
    const start = ui.rangeStart || ui.selectedDate;
    const end = ui.rangeEnd || ui.selectedDate;
    if (!start) return;
    ui.bookingDraft = { startDate: start, endDate: end, type: BookingType.FULL, note: '' };
    ui.error = null;
    ctx.rerender();
  },
  'calendar-edit-booking'(ctx, dataset) {
    const ui = ensureUi(ctx);
    const booking = ctx.state.bookings.find((entry) => entry.id === dataset.id);
    if (!booking) return;
    ui.bookingDraft = { ...booking };
    ui.error = null;
    ctx.rerender();
  },
  'calendar-remove-booking'(ctx, dataset) {
    setMessage(ctx, 'message', 'calendar.bookingRemoved');
    ctx.updateState((state) => removeBooking(state, dataset.id));
  },
  'calendar-book-half'(ctx, dataset) {
    const ui = ensureUi(ctx);
    if (!ui.selectedDate) return;
    const date = ui.selectedDate;
    setMessage(ctx, 'message', 'calendar.bookingSaved');
    ctx.updateState((state) => addBooking(state, { startDate: date, endDate: date, type: dataset.type }));
  },
  'calendar-book-selection'(ctx) {
    const ui = ensureUi(ctx);
    if (!ui.rangeStart || !ui.rangeEnd) return;
    const { rangeStart, rangeEnd } = ui;
    ui.rangeStart = null;
    ui.rangeEnd = null;
    setMessage(ctx, 'message', 'calendar.bookingSaved');
    ctx.updateState((state) => addBooking(state, { startDate: rangeStart, endDate: rangeEnd, type: BookingType.FULL }));
  },
  'calendar-add-custom-day'(ctx) {
    const ui = ensureUi(ctx);
    if (!ui.selectedDate) return;
    const date = ui.selectedDate;
    setMessage(ctx, 'message', 'calendar.customDayAdded');
    ctx.updateState((state) => addCustomNonWorkingDay(state, date));
  },
  'calendar-cancel-booking'(ctx) {
    const ui = ensureUi(ctx);
    ui.bookingDraft = null;
    ui.error = null;
    ctx.rerender();
  },
};

export const forms = {
  booking(ctx, form) {
    const ui = ensureUi(ctx);
    const data = new FormData(form);
    const rawHours = data.get('hours');
    const input = {
      startDate: data.get('startDate'),
      endDate: data.get('endDate'),
      type: data.get('type'),
      note: data.get('note') || '',
      // Empty hours clear hour-based leave; a filled value books hours.
      hours: rawHours === '' || rawHours === null ? null : Number(rawHours),
    };
    const errors = validateBookingInput(input);
    if (errors.length > 0) {
      ui.error = errors[0];
      ctx.rerender();
      return;
    }
    const bookingId = data.get('bookingId');
    ui.bookingDraft = null;
    ui.error = null;
    setMessage(ctx, 'message', 'calendar.bookingSaved');
    if (bookingId) {
      ctx.updateState((state) => updateBooking(state, bookingId, input));
    } else {
      ctx.updateState((state) => addBooking(state, input));
    }
  },
};

export const changes = {
  'calendar-filter'(ctx, dataset, event, element) {
    const ui = ensureUi(ctx);
    ui.filters[dataset.filter] = element.checked;
    ctx.rerender();
  },
};
