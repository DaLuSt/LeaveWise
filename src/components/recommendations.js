/**
 * Recommendation center with three views:
 * 1. Longest vacation periods (Strategy A)
 * 2. Most efficient use of leave (Strategy B)
 * 3. Best annual plan (Strategy C)
 *
 * Every recommendation shows its full calculation, can be added to the
 * calendar without overwriting existing bookings, rejected and compared.
 */

import { getRecommendations, addRecommendationToBookings } from '../services/planning-service.js';
import { rejectRecommendation, undoRejectRecommendation } from '../app/state.js';
import { RecommendationSort } from '../engine/ranking-engine.js';
import { PlanningPriority } from '../engine/portfolio-optimizer.js';
import { esc, renderMessage, setMessage } from './dom.js';

function ensureUi(ctx) {
  if (!ctx.ui.recommendations) {
    ctx.ui.recommendations = {
      tab: 'MAX_CONSECUTIVE',
      sortBy: RecommendationSort.LONGEST,
      priority: ctx.state.settings.optimization.priority,
      startYear: ctx.state.settings.year,
      endYear: ctx.state.settings.year,
      compare: [],
      itemsByKey: {},
    };
  }
  return ctx.ui.recommendations;
}

function overlapsBooking(ctx, candidate) {
  return ctx.state.bookings.some(
    (booking) => booking.startDate <= candidate.endDate && booking.endDate >= candidate.startDate,
  );
}

function holidayNames(ctx, candidate) {
  return (candidate.holidaysInPeriod || []).map((holiday) =>
    holiday.nameKey ? ctx.t(holiday.nameKey) : holiday.name,
  );
}

function recommendationCard(ctx, ui, candidate) {
  const names = holidayNames(ctx, candidate);
  const checked = ui.compare.includes(candidate.key) ? 'checked' : '';
  return `<article class="card recommendation-card">
    <h3>${esc(ctx.dateRange(candidate.startDate, candidate.endDate))}</h3>
    <dl class="definition-list">
      <div><dt>${esc(ctx.t('recommendations.totalDaysOff'))}</dt><dd>${esc(ctx.fmtNum(candidate.totalDays))}</dd></div>
      <div><dt>${esc(ctx.t('recommendations.requiredLeave'))}</dt><dd>${esc(ctx.fmtNum(candidate.leaveDays))}</dd></div>
      <div><dt>${esc(ctx.t('recommendations.holidays'))}</dt><dd>${esc(names.join(', ') || ctx.fmtNum(candidate.nonWorkingHolidayDays || 0))}</dd></div>
      <div><dt>${esc(ctx.t('recommendations.weekends'))}</dt><dd>${esc(ctx.fmtNum(candidate.weekendDays))}</dd></div>
      <div><dt>${esc(ctx.t('recommendations.efficiency'))}</dt><dd>${candidate.zeroLeave ? esc(ctx.t('recommendations.zeroLeave')) : esc(ctx.fmtNum(candidate.efficiency))}</dd></div>
    </dl>
    <details class="explanation">
      <summary>${esc(ctx.t('recommendations.explanationLabel'))}</summary>
      <p>${esc(ctx.t('recommendations.totalDaysOff'))}: ${esc(ctx.fmtNum(candidate.totalDays))} ·
        ${esc(ctx.t('recommendations.requiredLeave'))}: ${esc(ctx.fmtNum(candidate.leaveDays))} ·
        ${esc(ctx.t('recommendations.weekends'))}: ${esc(ctx.fmtNum(candidate.weekendDays))}</p>
      ${names.length > 0 ? `<p>${esc(ctx.t('calculator.includedHolidays'))}: ${esc(names.join(', '))}</p>` : ''}
      ${candidate.zeroLeave ? `<p>${esc(ctx.t('calculator.zeroLeaveExplanation'))}</p>` : ''}
    </details>
    ${overlapsBooking(ctx, candidate) ? `<p class="alert alert-warning small">${esc(ctx.t('recommendations.conflictWarning'))}</p>` : ''}
    ${candidate.bookedDays > 0 ? `<p class="muted small">${esc(ctx.t('recommendations.includedExistingBooking'))}</p>` : ''}
    <div class="button-row">
      <button type="button" class="button button-primary" data-action="rec-add" data-key="${esc(candidate.key)}">${esc(ctx.t('recommendations.addToCalendar'))}</button>
      <button type="button" class="button" data-action="rec-reject" data-key="${esc(candidate.key)}">${esc(ctx.t('recommendations.reject'))}</button>
      <label class="checkbox-label">
        <input type="checkbox" data-change="rec-compare" data-key="${esc(candidate.key)}" ${checked} />
        ${esc(ctx.t('recommendations.compare'))}
      </label>
    </div>
  </article>`;
}

function comparisonTable(ctx, ui) {
  const selected = ui.compare.map((key) => ui.itemsByKey[key]).filter(Boolean);
  if (selected.length < 2) return '';
  const rows = [
    [ctx.t('common.startDate'), (candidate) => ctx.fmtDate(candidate.startDate)],
    [ctx.t('common.endDate'), (candidate) => ctx.fmtDate(candidate.endDate)],
    [ctx.t('recommendations.totalDaysOff'), (candidate) => ctx.fmtNum(candidate.totalDays)],
    [ctx.t('recommendations.requiredLeave'), (candidate) => ctx.fmtNum(candidate.leaveDays)],
    [ctx.t('recommendations.weekends'), (candidate) => ctx.fmtNum(candidate.weekendDays)],
    [ctx.t('recommendations.holidays'), (candidate) => holidayNames(ctx, candidate).join(', ') || '–'],
    [ctx.t('recommendations.efficiency'), (candidate) => (candidate.zeroLeave ? ctx.t('recommendations.zeroLeave') : ctx.fmtNum(candidate.efficiency))],
  ];
  return `<section class="comparison">
    <h2>${esc(ctx.t('recommendations.comparison'))}</h2>
    <div class="table-wrapper">
      <table class="table">
        <thead><tr><th scope="col"></th>${selected.map((candidate) => `<th scope="col">${esc(ctx.dateRange(candidate.startDate, candidate.endDate))}</th>`).join('')}</tr></thead>
        <tbody>
          ${rows
            .map(
              ([label, getter]) => `<tr><th scope="row">${esc(label)}</th>${selected
                .map((candidate) => `<td>${esc(getter(candidate))}</td>`)
                .join('')}</tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </div>
  </section>`;
}

function sortOptions(ctx, selected) {
  const options = [
    [RecommendationSort.LONGEST, 'recommendations.sortLongest'],
    [RecommendationSort.FEWEST_LEAVE, 'recommendations.sortFewestLeave'],
    [RecommendationSort.HIGHEST_EFFICIENCY, 'recommendations.sortHighestEfficiency'],
    [RecommendationSort.EARLIEST, 'recommendations.sortEarliest'],
  ];
  return options
    .map(([value, labelKey]) => `<option value="${value}" ${selected === value ? 'selected' : ''}>${esc(ctx.t(labelKey))}</option>`)
    .join('');
}

function priorityOptions(ctx, selected) {
  const options = [
    [PlanningPriority.TOTAL_DAYS, 'recommendations.priorityTotalDays'],
    [PlanningPriority.PERIODS, 'recommendations.priorityPeriods'],
    [PlanningPriority.EFFICIENCY, 'recommendations.priorityEfficiency'],
    [PlanningPriority.BALANCED, 'recommendations.priorityBalanced'],
  ];
  return options
    .map(([value, labelKey]) => `<option value="${value}" ${selected === value ? 'selected' : ''}>${esc(ctx.t(labelKey))}</option>`)
    .join('');
}

/** @returns {string} recommendations HTML */
export function render(ctx) {
  const ui = ensureUi(ctx);
  ui.itemsByKey = {};
  const state = ctx.state;
  const tabs = [
    ['MAX_CONSECUTIVE', 'recommendations.tabLongest'],
    ['MAX_EFFICIENCY', 'recommendations.tabEfficiency'],
    ['ANNUAL_PLAN', 'recommendations.tabAnnualPlan'],
  ];
  let content = '';

  if (ui.tab === 'ANNUAL_PLAN') {
    const result = getRecommendations(state, {
      strategy: 'ANNUAL_PLAN',
      priority: ui.priority,
      startYear: ui.startYear,
      endYear: ui.endYear,
    });
    for (const item of result.items) ui.itemsByKey[item.key] = item;
    content = `
      <div class="card form-card">
        <label>${esc(ctx.t('recommendations.priority'))}
          <select data-change="rec-priority">${priorityOptions(ctx, ui.priority)}</select>
        </label>
        <label>${esc(ctx.t('recommendations.planStartYear'))}
          <input type="number" min="2000" max="2100" step="1" data-change="rec-start-year" value="${esc(ui.startYear)}" />
        </label>
        <label>${esc(ctx.t('recommendations.planEndYear'))}
          <input type="number" min="2000" max="2100" step="1" data-change="rec-end-year" value="${esc(ui.endYear)}" />
        </label>
      </div>
      ${result.plan.periods.length === 0 ? `<p class="muted">${esc(ctx.t('recommendations.noRecommendations'))}</p>` : `
        <section class="summary-grid">
          <div class="card summary-card"><span class="summary-label">${esc(ctx.t('recommendations.annualPlanTotal'))}</span><span class="summary-value">${esc(ctx.fmtNum(result.plan.totalDaysOff))}</span></div>
          <div class="card summary-card"><span class="summary-label">${esc(ctx.t('recommendations.annualPlanLeaveUsed'))}</span><span class="summary-value">${esc(ctx.fmtNum(result.plan.totalLeaveDays))}</span></div>
          <div class="card summary-card"><span class="summary-label">${esc(ctx.t('recommendations.quartersCovered'))}</span><span class="summary-value">${esc(ctx.fmtNum(result.plan.quartersCovered))}</span></div>
          <div class="card summary-card"><span class="summary-label">${esc(ctx.t('recommendations.planScore'))}</span><span class="summary-value">${esc(ctx.fmtNum(result.plan.score))}</span></div>
        </section>
        <div class="recommendation-grid">${result.items.map((item) => recommendationCard(ctx, ui, item)).join('')}</div>`}`;
  } else {
    const result = getRecommendations(state, {
      strategy: ui.tab,
      sortBy: ui.sortBy,
      limit: 5,
    });
    for (const item of [...result.items, ...(result.zeroLeavePeriods || [])]) ui.itemsByKey[item.key] = item;
    content = `
      <div class="card form-card toolbar-card">
        <label>${esc(ctx.t('recommendations.sortBy'))}
          <select data-change="rec-sort">${sortOptions(ctx, ui.sortBy)}</select>
        </label>
        <button type="button" class="button" data-action="rec-recalculate">${esc(ctx.t('recommendations.recalculate'))}</button>
      </div>
      ${result.items.length === 0 ? `<p class="muted">${esc(ctx.t('recommendations.noRecommendations'))}</p>` : `<div class="recommendation-grid">${result.items.map((item) => recommendationCard(ctx, ui, item)).join('')}</div>`}
      ${result.zeroLeavePeriods && result.zeroLeavePeriods.length > 0 ? `
        <section class="dashboard-section">
          <h2>${esc(ctx.t('recommendations.freePeriods'))}</h2>
          <div class="recommendation-grid">${result.zeroLeavePeriods.map((item) => recommendationCard(ctx, ui, item)).join('')}</div>
        </section>` : ''}`;
  }

  const rejected = state.rejectedRecommendations.map((key) => {
    const [startDate, endDate] = key.split('|');
    return `<li>${esc(startDate)} – ${esc(endDate)}
      <button type="button" class="button button-small" data-action="rec-undo-reject" data-key="${esc(key)}">${esc(ctx.t('recommendations.undoReject'))}</button>
    </li>`;
  });

  return `
    <div class="page-heading">
      <h1>${esc(ctx.t('recommendations.title'))}</h1>
      <p class="muted">${esc(ctx.t('recommendations.subtitle'))}</p>
    </div>
    ${renderMessage(ctx)}
    <div class="tabs" aria-label="${esc(ctx.t('recommendations.title'))}">
      ${tabs
        .map(
          ([value, labelKey]) => `<button type="button" aria-pressed="${ui.tab === value}" class="tab ${ui.tab === value ? 'active' : ''}" data-action="rec-tab" data-tab="${value}">${esc(ctx.t(labelKey))}</button>`,
        )
        .join('')}
    </div>
    ${content}
    ${comparisonTable(ctx, ui)}
    ${rejected.length > 0 ? `<section class="dashboard-section">
      <h2>${esc(ctx.t('recommendations.rejectedItems'))}</h2>
      <ul class="rejected-list">${rejected.join('')}</ul>
    </section>` : ''}`;
}

export const actions = {
  'rec-tab'(ctx, dataset) {
    const ui = ensureUi(ctx);
    ui.tab = dataset.tab;
    ui.compare = [];
    ctx.rerender();
  },
  'rec-recalculate'(ctx) {
    const ui = ensureUi(ctx);
    ui.itemsByKey = {};
    ctx.rerender();
  },
  'rec-add'(ctx, dataset) {
    const ui = ensureUi(ctx);
    const candidate = ui.itemsByKey[dataset.key];
    if (!candidate) return;
    const result = addRecommendationToBookings(ctx.state, candidate);
    setMessage(ctx, 'message', 'recommendations.addedBookings', { count: result.addedLeaveDays });
    if (result.skippedDays > 0) {
      ctx.ui.globalMessage = {
        textKey: 'recommendations.skippedBookedDays',
        params: { count: result.skippedDays },
        type: 'info',
      };
    }
    ctx.updateState(() => result.state);
  },
  'rec-reject'(ctx, dataset) {
    ctx.updateState((state) => rejectRecommendation(state, dataset.key));
  },
  'rec-undo-reject'(ctx, dataset) {
    ctx.updateState((state) => undoRejectRecommendation(state, dataset.key));
  },
};

export const forms = {};

export const changes = {
  'rec-sort'(ctx, dataset, event, element) {
    ensureUi(ctx).sortBy = element.value;
    ctx.rerender();
  },
  'rec-priority'(ctx, dataset, event, element) {
    ensureUi(ctx).priority = element.value;
    ctx.rerender();
  },
  'rec-start-year'(ctx, dataset, event, element) {
    const ui = ensureUi(ctx);
    const year = Number(element.value);
    if (Number.isInteger(year) && year >= 2000 && year <= 2100) {
      ui.startYear = year;
      ui.endYear = Math.max(ui.endYear, year);
      ctx.rerender();
    }
  },
  'rec-end-year'(ctx, dataset, event, element) {
    const ui = ensureUi(ctx);
    const year = Number(element.value);
    if (Number.isInteger(year) && year >= 2000 && year <= 2100) {
      ui.endYear = year;
      ui.startYear = Math.min(ui.startYear, year);
      ctx.rerender();
    }
  },
  'rec-compare'(ctx, dataset, event, element) {
    const ui = ensureUi(ctx);
    if (element.checked) {
      if (!ui.compare.includes(dataset.key)) ui.compare.push(dataset.key);
    } else {
      ui.compare = ui.compare.filter((key) => key !== dataset.key);
    }
    ctx.rerender();
  },
};
