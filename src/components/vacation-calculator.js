/**
 * Vacation calculator: mode 1 (desired days off -> required leave) and
 * mode 2 (available budget -> maximum consecutive days off). Both modes use
 * the same underlying calculation engine and show full explanations.
 */

import { calculateDesired, calculateBudget, getLeaveBalance } from '../services/planning-service.js';
import { esc, renderMessage, setMessage } from './dom.js';

function ensureUi(ctx) {
  if (!ctx.ui.calculator) {
    ctx.ui.calculator = {
      mode: 'mode1',
      result: null,
      error: null,
      errorField: null,
    };
  }
  return ctx.ui.calculator;
}

/** ARIA attributes that link a field to the form error message. */
function errorAttrs(ui, field) {
  return ui.error && ui.errorField === field
    ? ' aria-describedby="calculator-error" aria-invalid="true"'
    : '';
}

function monthOptions(ctx, selected) {
  const options = [`<option value="">${esc(ctx.t('calculator.preferredMonthAny'))}</option>`];
  for (let month = 1; month <= 12; month += 1) {
    options.push(
      `<option value="${month}" ${Number(selected) === month ? 'selected' : ''}>${esc(ctx.monthName(ctx.state.settings.year, month))}</option>`,
    );
  }
  return options.join('');
}

function explanationList(ctx, candidate) {
  const holidays = (candidate.holidaysInPeriod || []).map((holiday) =>
    holiday.nameKey ? ctx.t(holiday.nameKey) : holiday.name,
  );
  return `<dl class="definition-list">
    <div><dt>${esc(ctx.t('common.startDate'))}</dt><dd>${esc(ctx.fmtDate(candidate.startDate))}</dd></div>
    <div><dt>${esc(ctx.t('common.endDate'))}</dt><dd>${esc(ctx.fmtDate(candidate.endDate))}</dd></div>
    <div><dt>${esc(ctx.t('calculator.totalDaysOff'))}</dt><dd>${esc(ctx.fmtNum(candidate.totalDays))}</dd></div>
    <div><dt>${esc(ctx.t('calculator.requiredLeave'))}</dt><dd>${esc(ctx.fmtNum(candidate.leaveDays))}</dd></div>
    <div><dt>${esc(ctx.t('calculator.includedWeekends'))}</dt><dd>${esc(ctx.fmtNum(candidate.weekendDays))}</dd></div>
    <div><dt>${esc(ctx.t('calculator.includedHolidays'))}</dt><dd>${esc(holidays.join(', ') || ctx.t('common.none'))}</dd></div>
    ${candidate.efficiency !== null ? `<div><dt>${esc(ctx.t('calculator.efficiency'))}</dt><dd>${esc(ctx.fmtNum(candidate.efficiency))}</dd></div>` : ''}
  </dl>
  ${candidate.zeroLeave ? `<p class="alert alert-info">${esc(ctx.t('calculator.zeroLeaveExplanation'))}</p>` : ''}`;
}

function resultSection(ctx, result) {
  if (!result) return '';
  if (result.mode === 'DESIRED_DAYS_OFF') {
    if (!result.found) {
      return `<div class="alert alert-warning" role="status">
        <p>${esc(ctx.t('calculator.noResult'))}</p>
        <p>${esc(ctx.t('calculator.minLeaveRequired'))}: <strong>${esc(ctx.fmtNum(result.minLeaveDaysRequired))}</strong></p>
        <p class="muted small">${esc(ctx.t('calculator.noResultHint'))}</p>
      </div>`;
    }
    return `<section class="calc-result">
      <h3>${esc(ctx.t('calculator.bestRanges'))}</h3>
      <p class="calc-min-leave">${esc(ctx.t('calculator.minLeaveRequired'))}: <strong>${esc(ctx.fmtNum(result.minLeaveDaysRequired))}</strong></p>
      ${explanationList(ctx, result.best)}
      ${result.alternatives.length > 0 ? `<h4>${esc(ctx.t('calculator.alternatives'))}</h4>
      <ul class="alternative-list">
        ${result.alternatives
          .map(
            (candidate) => `<li>${esc(ctx.dateRange(candidate.startDate, candidate.endDate))} —
              ${esc(ctx.fmtNum(candidate.totalDays))} ${esc(ctx.t('common.freeDays'))},
              ${esc(ctx.fmtNum(candidate.leaveDays))} ${esc(ctx.t('common.leaveDays'))}</li>`,
          )
          .join('')}
      </ul>` : ''}
    </section>`;
  }
  // Mode 2: available budget
  if (!result.best) {
    return `<div class="alert alert-warning" role="status">${esc(ctx.t('calculator.noResult'))}</div>`;
  }
  return `<section class="calc-result">
    <h3>${esc(ctx.t('calculator.maxConsecutiveDays'))}</h3>
    ${explanationList(ctx, result.best)}
    ${result.alternatives.length > 0 ? `<h4>${esc(ctx.t('calculator.alternatives'))}</h4>
    <ul class="alternative-list">
      ${result.alternatives
        .map(
          (candidate) => `<li>${esc(ctx.dateRange(candidate.startDate, candidate.endDate))} —
            ${esc(ctx.fmtNum(candidate.totalDays))} ${esc(ctx.t('common.freeDays'))},
            ${esc(ctx.fmtNum(candidate.leaveDays))} ${esc(ctx.t('common.leaveDays'))}</li>`,
        )
        .join('')}
    </ul>` : ''}
  </section>`;
}

/** @returns {string} calculator HTML */
export function render(ctx) {
  const ui = ensureUi(ctx);
  const state = ctx.state;
  const balance = getLeaveBalance(state);
  const year = state.settings.year;
  const mode1 = ui.mode === 'mode1';
  return `
    <div class="page-heading">
      <h1>${esc(ctx.t('calculator.title'))}</h1>
      <p class="muted">${esc(ctx.t('calculator.subtitle'))}</p>
    </div>
    ${renderMessage(ctx)}
    <div class="tabs" aria-label="${esc(ctx.t('calculator.mode'))}">
      <button type="button" aria-pressed="${mode1}" class="tab ${mode1 ? 'active' : ''}" data-action="calc-mode" data-mode="mode1">${esc(ctx.t('calculator.mode1'))}</button>
      <button type="button" aria-pressed="${!mode1}" class="tab ${!mode1 ? 'active' : ''}" data-action="calc-mode" data-mode="mode2">${esc(ctx.t('calculator.mode2'))}</button>
    </div>
    <div class="card form-card">
      ${mode1 ? `
        <h2>${esc(ctx.t('calculator.mode1Title'))}</h2>
        <p class="muted">${esc(ctx.t('calculator.mode1Question'))}</p>
        <form data-form="calc-mode1">
          <div class="form-grid">
            <label>${esc(ctx.t('calculator.desiredDays'))}
              <input type="number" name="desiredDays" min="1" step="1" required value="${esc(ui.desiredDays ?? 4)}"${errorAttrs(ui, 'desiredDays')} />
            </label>
            <label>${esc(ctx.t('calculator.preferredMonth'))}
              <select name="preferredMonth">${monthOptions(ctx, ui.preferredMonth)}</select>
            </label>
            <label>${esc(ctx.t('calculator.preferredStartDate'))} (${esc(ctx.t('common.optional'))})
              <input type="date" name="preferredStartDate" value="${esc(ui.preferredStartDate || '')}" />
            </label>
            <label>${esc(ctx.t('calculator.maxBudget'))}
              <input type="number" name="maxBudget" min="0" step="0.5" value="${esc(ui.maxBudget ?? balance.remaining)}" />
            </label>
          </div>
          <p class="muted small">${esc(ctx.t('common.year'))}: ${year} · ${esc(ctx.t('calculator.useRemainingBalance'))}: ${esc(ctx.fmtNum(balance.remaining))}</p>
          <button type="submit" class="button button-primary">${esc(ctx.t('calculator.calculate'))}</button>
        </form>` : `
        <h2>${esc(ctx.t('calculator.mode2Title'))}</h2>
        <p class="muted">${esc(ctx.t('calculator.mode2Question'))}</p>
        <form data-form="calc-mode2">
          <div class="form-grid">
            <label>${esc(ctx.t('calculator.availableDays'))}
              <input type="number" name="availableDays" min="0" step="0.5" required value="${esc(ui.availableDays ?? balance.remaining)}"${errorAttrs(ui, 'availableDays')} />
            </label>
            <label>${esc(ctx.t('calculator.preferredMonth'))}
              <select name="preferredMonth">${monthOptions(ctx, ui.preferredMonth)}</select>
            </label>
          </div>
          <p class="muted small">${esc(ctx.t('common.year'))}: ${year} · ${esc(ctx.t('calculator.useRemainingBalance'))}: ${esc(ctx.fmtNum(balance.remaining))}</p>
          <button type="submit" class="button button-primary">${esc(ctx.t('calculator.calculate'))}</button>
        </form>`}
      ${ui.error ? `<div class="alert alert-error" role="alert" id="calculator-error">${esc(ctx.t(ui.error))}</div>` : ''}
    </div>
    <div aria-live="polite">${resultSection(ctx, ui.result)}</div>`;
}

export const actions = {
  'calc-mode'(ctx, dataset) {
    const ui = ensureUi(ctx);
    ui.mode = dataset.mode;
    ui.result = null;
    ui.error = null;
    ctx.rerender();
  },
};

export const forms = {
  'calc-mode1'(ctx, form) {
    const ui = ensureUi(ctx);
    const data = new FormData(form);
    const desiredDays = Number(data.get('desiredDays'));
    if (!Number.isInteger(desiredDays) || desiredDays < 1) {
      ui.error = 'validation.desiredDaysPositive';
      ui.errorField = 'desiredDays';
      ctx.rerender();
      return;
    }
    ui.desiredDays = desiredDays;
    ui.preferredMonth = data.get('preferredMonth') || null;
    ui.preferredStartDate = data.get('preferredStartDate') || null;
    ui.maxBudget = data.get('maxBudget') !== '' && data.get('maxBudget') !== null ? Number(data.get('maxBudget')) : undefined;
    ui.error = null;
    ui.result = calculateDesired(ctx.state, desiredDays, {
      preferredMonth: ui.preferredMonth ? Number(ui.preferredMonth) : null,
      preferredStartDate: ui.preferredStartDate,
      maxBudget: ui.maxBudget,
    });
    ctx.rerender();
  },
  'calc-mode2'(ctx, form) {
    const ui = ensureUi(ctx);
    const data = new FormData(form);
    const availableDays = Number(data.get('availableDays'));
    if (!Number.isFinite(availableDays) || availableDays < 0) {
      ui.error = 'validation.budgetNegative';
      ui.errorField = 'availableDays';
      ctx.rerender();
      return;
    }
    ui.availableDays = availableDays;
    ui.preferredMonth = data.get('preferredMonth') || null;
    ui.error = null;
    ui.result = calculateBudget(ctx.state, availableDays, {
      preferredMonth: ui.preferredMonth ? Number(ui.preferredMonth) : null,
    });
    ctx.rerender();
  },
};

export const changes = {};
