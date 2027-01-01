/**
 * Settings: general, annual leave, working schedule, holiday policies,
 * custom days, optimization preferences and data management (import/export
 * and reset). Every change is validated and persisted to LocalStorage.
 */

import {
  SUPPORTED_LANGUAGES,
  getLocale,
} from '../i18n/locale-config.js';
import {
  listSupportedCountries,
  getRegionsForCountry,
  getCountryConfig,
  getRegionalHolidaysForYear,
} from '../countries/registry.js';
import { resolveHolidaysForYear } from '../engine/holiday-engine.js';
import { LiberationPolicyType } from '../countries/nl/rules.js';
import { isValidISODate } from '../engine/date-utils.js';
import { getLeaveBalance } from '../services/planning-service.js';
import {
  updateSettings,
  addCustomHoliday,
  removeCustomHoliday,
  addEmployerHoliday,
  removeEmployerHoliday,
  addCustomNonWorkingDay,
  removeCustomNonWorkingDay,
  resetAllState,
} from '../app/state.js';
import { exportJSON } from '../services/storage-service.js';
import { importJSON } from '../services/import-service.js';
import { exportSharePlan, parseSharePlan, mergeSharePlan } from '../services/plan-share-service.js';
import { bookingsToCSV, buildICS, collectCalendarEvents } from '../services/export-service.js';
import { downloadFile, esc, renderMessage, setMessage } from './dom.js';
import { PlanningPriority } from '../engine/portfolio-optimizer.js';
import { syncUrlWithState } from '../app/link-preferences.js';
import { THEME_OPTIONS } from '../app/theme-palettes.js';

function ensureUi(ctx) {
  if (!ctx.ui.settings) {
    ctx.ui.settings = {
      error: null,
      errorField: null,
      holidaySearch: '',
      export: { bookings: true, holidays: true, custom: true },
    };
  }
  return ctx.ui.settings;
}

/** ARIA attributes that link a field to the settings error message. */
function errorAttrs(ui, field) {
  return ui.error && ui.errorField === field
    ? ' aria-describedby="settings-error" aria-invalid="true"'
    : '';
}

function holidayName(ctx, holiday) {
  return holiday.nameKey ? ctx.t(holiday.nameKey) : holiday.name;
}

function section(titleKey, content) {
  return `<section class="card settings-section">
    <h2>${esc(titleKey)}</h2>
    ${content}
  </section>`;
}

/** @returns {string} settings HTML */
export function render(ctx) {
  const ui = ensureUi(ctx);
  const state = ctx.state;
  const settings = state.settings;
  const balance = getLeaveBalance(state);
  const countryConfig = getCountryConfig(settings.country);
  const regions = getRegionsForCountry(settings.country);
  const regionNamesByCode = new Map(regions.map((region) => [region.code, ctx.t(region.nameKey)]));
  const regionalHolidays = getRegionalHolidaysForYear(settings.country, settings.year).map((holiday) => ({
    ...holiday,
    enabled: settings.regionalHolidays[holiday.id] === true,
  }));
  const holidays = resolveHolidaysForYear(settings.country, settings.year, {
    ...settings,
    customHolidays: state.customHolidays,
  }).filter((holiday) => holiday.category !== 'CUSTOM');
  const policy = settings.liberationDayPolicy;

  const general = `
    <div class="form-grid">
      <label>${esc(ctx.t('settings.language'))}
        <select data-change="settings-language">
          ${SUPPORTED_LANGUAGES.map(
            (language) => `<option value="${language.code}" ${settings.language === language.code ? 'selected' : ''}>${esc(language.label)}</option>`,
          ).join('')}
        </select>
      </label>
      <label>${esc(ctx.t('settings.country'))}
        <select data-change="settings-country">
          ${listSupportedCountries()
            .map(
              (country) => `<option value="${country.countryCode}" ${settings.country === country.countryCode ? 'selected' : ''}>${esc(ctx.t(country.nameKey))}</option>`,
            )
            .join('')}
        </select>
      </label>
      <label>${esc(ctx.t('settings.calendarYear'))}
        <input type="number" min="1900" max="2200" step="1" value="${settings.year}" data-change="settings-year"${errorAttrs(ui, 'settings-year')} />
      </label>
      <label>${esc(ctx.t('settings.theme'))}
        <select data-change="settings-theme">
          ${THEME_OPTIONS.map(
            (theme) =>
              `<option value="${theme}" ${settings.theme === theme ? 'selected' : ''}>${esc(ctx.t(`settings.theme${theme.charAt(0).toUpperCase()}${theme.slice(1)}`))}</option>`,
          ).join('')}
        </select>
      </label>
    </div>
    <p class="muted small">${esc(ctx.t('common.language'))}: ${esc(getLocale(settings.language, countryConfig))} · ${esc(ctx.t('settings.country'))}: ${esc(ctx.t(countryConfig.nameKey))}</p>`;

  const annualLeave = `
    <div class="form-grid">
      <label>${esc(ctx.t('settings.allowance'))}
        <input type="number" min="0" step="0.5" value="${settings.annualLeaveAllowance}" data-change="settings-allowance"${errorAttrs(ui, 'settings-allowance')} />
      </label>
      <label>${esc(ctx.t('settings.alreadyUsed'))}
        <input type="number" min="0" step="0.5" value="${settings.alreadyUsedDays}" data-change="settings-used"${errorAttrs(ui, 'settings-used')} />
      </label>
    </div>
    <dl class="definition-list">
      <div><dt>${esc(ctx.t('settings.plannedDays'))}</dt><dd>${esc(ctx.fmtNum(balance.planned))}</dd></div>
      <div><dt>${esc(ctx.t('settings.remaining'))}</dt><dd>${esc(ctx.fmtNum(balance.remaining))}</dd></div>
    </dl>`;

  const weekdayNames = ctx.weekdayNames(1, 'long');
  const workingSchedule = `<fieldset>
    <legend>${esc(ctx.t('settings.workingDays'))}</legend>
    <div class="checkbox-grid">
      ${weekdayNames
        .map((name, index) => {
          const day = index + 1;
          const checked = settings.workingDays.includes(day);
          const hours = settings.workHours && settings.workHours[day] !== undefined ? settings.workHours[day] : 8;
          return `<label class="checkbox-label">
            <input type="checkbox" data-change="settings-working-day" data-day="${day}" ${checked ? 'checked' : ''}${errorAttrs(ui, 'settings-working-day')} />
            ${esc(name)}
            ${checked ? `<input type="number" class="hours-input" min="0" step="0.5" value="${hours}" data-change="settings-work-hours" data-day="${day}" aria-label="${esc(ctx.t('settings.workHours'))} ${esc(name)}"${errorAttrs(ui, 'settings-work-hours')} />` : ''}
          </label>`;
        })
        .join('')}
    </div>
  </fieldset>`;

  const holidayRows = holidays
    .map((holiday) => {
      const name = holidayName(ctx, holiday);
      const search = `${name} ${holiday.date}`.toLowerCase();
      return `<li class="holiday-row" data-search="${esc(search)}">
        <label class="checkbox-label">
          <input type="checkbox" data-change="settings-holiday-override" data-id="${esc(holiday.id)}" ${holiday.isNonWorking ? 'checked' : ''} />
          <span>
            ${esc(name)} — ${esc(ctx.fmtDate(holiday.date))}
            ${holiday.official ? `<span class="badge">${esc(ctx.t('settings.officialHoliday'))}</span>` : ''}
          </span>
        </label>
      </li>`;
    })
    .join('');

  const regionalRows = regionalHolidays
    .map((holiday) => {
      const name = holidayName(ctx, holiday);
      const regionNames = holiday.regions.map((code) => regionNamesByCode.get(code) || code).join(', ');
      const search = `${name} ${holiday.date} ${regionNames}`.toLowerCase();
      return `<li class="holiday-row" data-search="${esc(search)}">
        <label class="checkbox-label">
          <input type="checkbox" data-change="settings-regional" data-id="${esc(holiday.id)}" ${holiday.enabled ? 'checked' : ''} />
          <span>
            ${esc(name)} — ${esc(ctx.fmtDate(holiday.date))}
            <span class="badge">${esc(regionNames)}</span>
            <span class="badge">${esc(ctx.t('settings.regionalBadge'))}</span>
          </span>
        </label>
      </li>`;
    })
    .join('');

  const regionalSection = regionalHolidays.length > 0 ? `
    <h3>${esc(ctx.t('settings.extraHolidays'))}</h3>
    <p class="muted small">${esc(ctx.t('settings.extraHolidaysHelp'))}</p>
    <ul class="holiday-list">${regionalRows}</ul>` : '';

  const liberationPolicyOptions = [
    [LiberationPolicyType.EVERY_YEAR, 'settings.policyEveryYear'],
    [LiberationPolicyType.EVERY_FIVE_YEARS, 'settings.policyEveryFiveYears'],
    [LiberationPolicyType.SPECIFIED_YEARS, 'settings.policySpecifiedYears'],
    [LiberationPolicyType.NEVER, 'settings.policyNever'],
  ]
    .map(([value, labelKey]) => `<option value="${value}" ${policy.type === value ? 'selected' : ''}>${esc(ctx.t(labelKey))}</option>`)
    .join('');

  // The Liberation Day policy is specific to the Netherlands; hide it for
  // other countries to keep the interface focused (the stored value is kept).
  const liberationSettings = settings.country === 'NL' ? `
    <div class="form-grid">
      <label>${esc(ctx.t('settings.liberationPolicy'))}
        <select data-change="settings-liberation-policy">${liberationPolicyOptions}</select>
      </label>
      ${policy.type === LiberationPolicyType.EVERY_FIVE_YEARS ? `
        <label>${esc(ctx.t('settings.anchorYear'))}
          <input type="number" min="1900" max="2200" step="1" value="${policy.anchorYear}" data-change="settings-liberation-anchor" />
        </label>` : ''}
      ${policy.type === LiberationPolicyType.SPECIFIED_YEARS ? `
        <label>${esc(ctx.t('settings.specifiedYears'))}
          <input type="text" value="${esc((policy.years || []).join(', '))}" placeholder="${esc(ctx.t('settings.specifiedYearsHelp'))}" data-change="settings-liberation-years" />
        </label>` : ''}
    </div>` : '';

  const holidaysSettings = `
    <p class="muted small">${esc(ctx.t('settings.disclaimer'))}</p>
    <p class="muted small">${esc(ctx.t('settings.holidayOverrideHelp'))}</p>
    <input type="search" class="holiday-search" data-input="settings-holiday-search"
      value="${esc(ui.holidaySearch)}" placeholder="${esc(ctx.t('settings.searchHolidays'))}"
      aria-label="${esc(ctx.t('settings.searchHolidays'))}" />
    <ul class="holiday-list">${holidayRows}</ul>
    ${regionalSection}
    <p class="muted small" id="holiday-search-empty" hidden>${esc(ctx.t('settings.noSearchResults'))}</p>
    ${liberationSettings}`;

  const customHolidays = `
    ${state.customHolidays.length > 0 ? `<ul class="holiday-list">
      ${state.customHolidays
        .map(
          (holiday) => `<li class="holiday-row">
            <span>${esc(holiday.name)} — ${esc(ctx.fmtDate(holiday.date))} ${holiday.isNonWorking ? `· ${esc(ctx.t('settings.nonWorking'))}` : ''}</span>
            <button type="button" class="button button-small button-danger" data-action="settings-remove-custom-holiday" data-id="${esc(holiday.id)}">${esc(ctx.t('common.delete'))}</button>
          </li>`,
        )
        .join('')}
    </ul>` : ''}
    <form data-form="custom-holiday" class="form-grid">
      <label>${esc(ctx.t('common.date'))}
        <input type="date" name="date" required${errorAttrs(ui, 'custom-holiday-date')} />
      </label>
      <label>${esc(ctx.t('settings.holidayName'))}
        <input type="text" name="name" required${errorAttrs(ui, 'custom-holiday-name')} />
      </label>
      <label class="checkbox-label">
        <input type="checkbox" name="isNonWorking" checked />
        ${esc(ctx.t('settings.nonWorking'))}
      </label>
      <button type="submit" class="button button-primary">${esc(ctx.t('settings.addCustomHoliday'))}</button>
    </form>`;

  const employerDays = `
    <p class="muted small">${esc(ctx.t('settings.employerDayHelp'))}</p>
    ${(state.employerHolidays || []).length > 0 ? `<ul class="holiday-list">
      ${state.employerHolidays
        .map(
          (holiday) => `<li class="holiday-row">
            <span>${esc(holiday.name)} — ${esc(ctx.fmtDate(holiday.date))} ${holiday.isNonWorking ? `· ${esc(ctx.t('settings.nonWorking'))}` : ''}</span>
            <button type="button" class="button button-small button-danger" data-action="settings-remove-employer-day" data-id="${esc(holiday.id)}">${esc(ctx.t('common.delete'))}</button>
          </li>`,
        )
        .join('')}
    </ul>` : ''}
    <form data-form="employer-holiday" class="form-grid">
      <label>${esc(ctx.t('common.date'))}
        <input type="date" name="date" required${errorAttrs(ui, 'employer-holiday-date')} />
      </label>
      <label>${esc(ctx.t('settings.holidayName'))}
        <input type="text" name="name" required${errorAttrs(ui, 'employer-holiday-name')} />
      </label>
      <label class="checkbox-label">
        <input type="checkbox" name="isNonWorking" checked />
        ${esc(ctx.t('settings.nonWorking'))}
      </label>
      <button type="submit" class="button button-primary">${esc(ctx.t('settings.addEmployerDay'))}</button>
    </form>`;

  const sortedCustomDays = [...state.customNonWorkingDays].sort();
  const customDays = `
    ${sortedCustomDays.length > 0 ? `<ul class="holiday-list">
      ${sortedCustomDays
        .map(
          (date) => `<li class="holiday-row">
            <span>${esc(ctx.fmtDate(date))}</span>
            <button type="button" class="button button-small button-danger" data-action="settings-remove-custom-day" data-date="${esc(date)}">${esc(ctx.t('common.delete'))}</button>
          </li>`,
        )
        .join('')}
    </ul>` : ''}
    <form data-form="custom-non-working-day" class="form-grid">
      <label>${esc(ctx.t('common.date'))}
        <input type="date" name="date" required${errorAttrs(ui, 'custom-day-date')} />
      </label>
      <button type="submit" class="button button-primary">${esc(ctx.t('settings.addCustomNonWorkingDay'))}</button>
    </form>`;

  const optimization = `
    <label>${esc(ctx.t('settings.priority'))}
      <select data-change="settings-priority">
        ${[
          [PlanningPriority.TOTAL_DAYS, 'recommendations.priorityTotalDays'],
          [PlanningPriority.PERIODS, 'recommendations.priorityPeriods'],
          [PlanningPriority.EFFICIENCY, 'recommendations.priorityEfficiency'],
          [PlanningPriority.BALANCED, 'recommendations.priorityBalanced'],
        ]
          .map(([value, labelKey]) => `<option value="${value}" ${settings.optimization.priority === value ? 'selected' : ''}>${esc(ctx.t(labelKey))}</option>`)
          .join('')}
      </select>
    </label>`;

  const exportFilters = [
    ['bookings', 'calendar.showBookings'],
    ['holidays', 'calendar.showHolidays'],
    ['custom', 'calendar.showCustom'],
  ]
    .map(
      ([key, labelKey]) => `<label class="checkbox-label">
        <input type="checkbox" data-change="settings-export-filter" data-filter="${key}" ${ui.export[key] ? 'checked' : ''} />
        ${esc(ctx.t(labelKey))}
      </label>`,
    )
    .join('');

  const dataManagement = `
    <fieldset>
      <legend>${esc(ctx.t('common.export'))}</legend>
      <div class="checkbox-grid">${exportFilters}</div>
      <div class="button-row">
        <button type="button" class="button" data-action="settings-export-json">${esc(ctx.t('settings.exportJson'))}</button>
        <button type="button" class="button" data-action="settings-export-csv" ${ui.export.bookings ? '' : 'disabled'}>${esc(ctx.t('settings.exportCsv'))}</button>
        <button type="button" class="button" data-action="settings-export-ics">${esc(ctx.t('settings.exportIcs'))}</button>
      </div>
    </fieldset>
    <fieldset>
      <legend>${esc(ctx.t('common.import'))}</legend>
      <label class="file-label">${esc(ctx.t('settings.importJson'))}
        <input type="file" accept=".json,application/json" data-change="import-json" />
      </label>
    </fieldset>
    <fieldset>
      <legend>${esc(ctx.t('settings.sharePlan'))}</legend>
      <p class="muted small">${esc(ctx.t('settings.sharePlanDescription'))}</p>
      <div class="button-row">
        <button type="button" class="button" data-action="settings-share-export">${esc(ctx.t('settings.sharePlanExport'))}</button>
      </div>
      <label class="file-label">${esc(ctx.t('settings.sharePlanImport'))}
        <input type="file" accept=".json,application/json" data-change="import-share-plan" />
      </label>
    </fieldset>
    <fieldset>
      <legend>${esc(ctx.t('settings.resetData'))}</legend>
      <button type="button" class="button button-danger" data-action="settings-reset">${esc(ctx.t('settings.resetData'))}</button>
    </fieldset>`;

  return `
    <div class="page-heading">
      <h1>${esc(ctx.t('settings.title'))}</h1>
    </div>
    ${renderMessage(ctx)}
    ${ui.error ? `<div class="alert alert-error" role="alert" id="settings-error">${esc(ctx.t(ui.error))}</div>` : ''}
    <div class="settings-grid">
      ${section(ctx.t('settings.general'), general)}
      ${section(ctx.t('settings.annualLeave'), annualLeave)}
      ${section(ctx.t('settings.workingSchedule'), workingSchedule)}
      ${section(ctx.t('settings.holidaysSettings'), holidaysSettings)}
      ${section(ctx.t('settings.customHolidays'), customHolidays)}
      ${section(ctx.t('settings.employerDays'), employerDays)}
      ${section(ctx.t('settings.customNonWorkingDays'), customDays)}
      ${section(ctx.t('settings.optimization'), optimization)}
      ${section(ctx.t('settings.dataManagement'), dataManagement)}
    </div>`;
}

function parseNonNegative(value) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

export const actions = {
  'settings-remove-custom-holiday'(ctx, dataset) {
    ctx.updateState((state) => removeCustomHoliday(state, dataset.id));
  },
  'settings-remove-employer-day'(ctx, dataset) {
    ctx.updateState((state) => removeEmployerHoliday(state, dataset.id));
  },
  'settings-remove-custom-day'(ctx, dataset) {
    ctx.updateState((state) => removeCustomNonWorkingDay(state, dataset.date));
  },
  'settings-export-json'(ctx) {
    downloadFile(`vakantieplanner-backup-${ctx.state.settings.year}.json`, exportJSON(ctx.state), 'application/json');
  },
  'settings-share-export'(ctx) {
    downloadFile(
      `vakantieplanner-deelplan-${ctx.state.settings.year}.json`,
      exportSharePlan(ctx.state),
      'application/json',
    );
  },
  'settings-export-csv'(ctx) {
    const ui = ensureUi(ctx);
    if (!ui.export.bookings) return;
    const labels = {
      startDate: ctx.t('common.startDate'),
      endDate: ctx.t('common.endDate'),
      type: ctx.t('calendar.bookingType'),
      note: ctx.t('common.note'),
      total: ctx.t('common.total'),
      fullDay: ctx.t('common.fullDay'),
      halfAm: ctx.t('common.morning'),
      halfPm: ctx.t('common.afternoon'),
    };
    downloadFile(`vakantieplanner-boekingen-${ctx.state.settings.year}.csv`, bookingsToCSV(ctx.state.bookings, labels), 'text/csv');
  },
  'settings-export-ics'(ctx) {
    const ui = ensureUi(ctx);
    const state = ctx.state;
    const year = state.settings.year;
    const holidays = ui.export.holidays
      ? resolveHolidaysForYear(state.settings.country, year, { ...state.settings, customHolidays: state.customHolidays })
          .filter((holiday) => holiday.isNonWorking)
          .map((holiday) => ({ id: holiday.id, date: holiday.date, name: holidayName(ctx, holiday) }))
      : [];
    const events = collectCalendarEvents(
      {
        bookings: ui.export.bookings ? state.bookings : [],
        holidays,
        customNonWorkingDays: ui.export.custom ? state.customNonWorkingDays : [],
      },
      { vacation: ctx.t('calendar.legendBookedLeave'), dayOff: ctx.t('calendar.legendCustomDay') },
    );
    downloadFile(`vakantieplanner-${year}.ics`, buildICS(events), 'text/calendar');
  },
  'settings-reset'(ctx) {
    if (!window.confirm(ctx.t('settings.resetConfirm'))) return;
    const fresh = resetAllState();
    ctx.updateState(() => fresh);
    ctx.setLanguage(fresh.settings.language);
    setMessage(ctx, 'message', 'settings.resetDone');
    ctx.rerender();
  },
};

export const forms = {
  'custom-holiday'(ctx, form) {
    const ui = ensureUi(ctx);
    const data = new FormData(form);
    const date = data.get('date');
    const name = (data.get('name') || '').trim();
    if (!isValidISODate(date)) {
      ui.error = 'errors.invalidDate';
      ui.errorField = 'custom-holiday-date';
      ctx.rerender();
      return;
    }
    if (!name) {
      ui.error = 'validation.holidayNameRequired';
      ui.errorField = 'custom-holiday-name';
      ctx.rerender();
      return;
    }
    ui.error = null;
    ctx.updateState((state) =>
      addCustomHoliday(state, { date, name, isNonWorking: data.get('isNonWorking') === 'on' }),
    );
  },
  'employer-holiday'(ctx, form) {
    const ui = ensureUi(ctx);
    const data = new FormData(form);
    const date = data.get('date');
    const name = (data.get('name') || '').trim();
    if (!isValidISODate(date)) {
      ui.error = 'errors.invalidDate';
      ui.errorField = 'employer-holiday-date';
      ctx.rerender();
      return;
    }
    if (!name) {
      ui.error = 'validation.holidayNameRequired';
      ui.errorField = 'employer-holiday-name';
      ctx.rerender();
      return;
    }
    ui.error = null;
    ctx.updateState((state) =>
      addEmployerHoliday(state, { date, name, isNonWorking: data.get('isNonWorking') === 'on' }),
    );
  },
  'custom-non-working-day'(ctx, form) {
    const ui = ensureUi(ctx);
    const data = new FormData(form);
    const date = data.get('date');
    if (!isValidISODate(date)) {
      ui.error = 'errors.invalidDate';
      ui.errorField = 'custom-day-date';
      ctx.rerender();
      return;
    }
    ui.error = null;
    ctx.updateState((state) => addCustomNonWorkingDay(state, date));
  },
};

export const changes = {
  'settings-language'(ctx, dataset, event, element) {
    ctx.setLanguage(element.value);
  },
  'settings-country'(ctx, dataset, event, element) {
    ctx.updateState((state) => updateSettings(state, { country: element.value, region: '' }));
    syncUrlWithState(ctx.state);
  },
  'settings-year'(ctx, dataset, event, element) {
    const ui = ensureUi(ctx);
    const year = Number(element.value);
    if (!Number.isInteger(year) || year < 1900 || year > 2200) {
      ui.error = 'validation.yearInvalid';
      ui.errorField = 'settings-year';
      ctx.rerender();
      return;
    }
    ui.error = null;
    ctx.updateState((state) => updateSettings(state, { year }));
  },
  'settings-theme'(ctx, dataset, event, element) {
    ctx.updateState((state) => updateSettings(state, { theme: element.value }));
  },
  'settings-allowance'(ctx, dataset, event, element) {
    const value = parseNonNegative(element.value);
    if (value === null) {
      const ui = ensureUi(ctx);
      ui.error = 'validation.negativeNumber';
      ui.errorField = 'settings-allowance';
      ctx.rerender();
      return;
    }
    ensureUi(ctx).error = null;
    ctx.updateState((state) => updateSettings(state, { annualLeaveAllowance: value }));
  },
  'settings-used'(ctx, dataset, event, element) {
    const value = parseNonNegative(element.value);
    if (value === null) {
      const ui = ensureUi(ctx);
      ui.error = 'validation.negativeNumber';
      ui.errorField = 'settings-used';
      ctx.rerender();
      return;
    }
    ensureUi(ctx).error = null;
    ctx.updateState((state) => updateSettings(state, { alreadyUsedDays: value }));
  },
  'settings-working-day'(ctx, dataset, event, element) {
    const ui = ensureUi(ctx);
    const day = Number(dataset.day);
    const current = ctx.state.settings.workingDays;
    const next = element.checked ? [...new Set([...current, day])].sort() : current.filter((entry) => entry !== day);
    if (next.length === 0) {
      ui.error = 'validation.required';
      ui.errorField = 'settings-working-day';
      ctx.rerender();
      return;
    }
    ui.error = null;
    ctx.updateState((state) => updateSettings(state, { workingDays: next }));
  },
  'settings-work-hours'(ctx, dataset, event, element) {
    const ui = ensureUi(ctx);
    const value = parseNonNegative(element.value);
    if (value === null) {
      ui.error = 'validation.negativeNumber';
      ui.errorField = 'settings-work-hours';
      ctx.rerender();
      return;
    }
    ui.error = null;
    const day = Number(dataset.day);
    ctx.updateState((state) =>
      updateSettings(state, { workHours: { ...(state.settings.workHours || {}), [day]: value } }),
    );
  },
  'settings-holiday-override'(ctx, dataset, event, element) {
    const overrides = { ...ctx.state.settings.holidayOverrides, [dataset.id]: { nonWorking: element.checked } };
    ctx.updateState((state) => updateSettings(state, { holidayOverrides: overrides }));
  },
  'settings-liberation-policy'(ctx, dataset, event, element) {
    const policy = { ...ctx.state.settings.liberationDayPolicy, type: element.value };
    ctx.updateState((state) => updateSettings(state, { liberationDayPolicy: policy }));
  },
  'settings-liberation-anchor'(ctx, dataset, event, element) {
    const anchorYear = Number(element.value);
    if (!Number.isInteger(anchorYear)) return;
    const policy = { ...ctx.state.settings.liberationDayPolicy, anchorYear };
    ctx.updateState((state) => updateSettings(state, { liberationDayPolicy: policy }));
  },
  'settings-liberation-years'(ctx, dataset, event, element) {
    const years = element.value
      .split(',')
      .map((part) => Number(part.trim()))
      .filter((year) => Number.isInteger(year));
    const policy = { ...ctx.state.settings.liberationDayPolicy, years };
    ctx.updateState((state) => updateSettings(state, { liberationDayPolicy: policy }));
  },
  'settings-regional'(ctx, dataset, event, element) {
    const regionalHolidays = { ...ctx.state.settings.regionalHolidays, [dataset.id]: element.checked };
    ctx.updateState((state) => updateSettings(state, { regionalHolidays }));
  },
  'settings-priority'(ctx, dataset, event, element) {
    const optimization = { ...ctx.state.settings.optimization, priority: element.value };
    ctx.updateState((state) => updateSettings(state, { optimization }));
  },
  'settings-export-filter'(ctx, dataset, event, element) {
    const ui = ensureUi(ctx);
    ui.export[dataset.filter] = element.checked;
    ctx.rerender();
  },
  'import-json'(ctx, dataset, event, element) {
    const file = element.files && element.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = importJSON(String(reader.result));
        ctx.updateState(() => imported);
        ctx.setLanguage(imported.settings.language);
        setMessage(ctx, 'message', 'settings.importSuccess');
      } catch (error) {
        setMessage(ctx, 'globalMessage', 'settings.importError', { message: error.message }, 'error');
      }
      ctx.rerender();
    };
    reader.readAsText(file);
  },
  'import-share-plan'(ctx, dataset, event, element) {
    const file = element.files && element.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const plan = parseSharePlan(String(reader.result));
        if (!window.confirm(ctx.t('settings.sharePlanConfirm', { count: plan.bookings.length }))) {
          ctx.rerender();
          return;
        }
        const result = mergeSharePlan(ctx.state, plan);
        ctx.updateState(() => result.state);
        setMessage(ctx, 'message', 'settings.sharePlanSuccess', {
          added: result.added.length,
          skipped: result.skipped,
        });
      } catch (error) {
        setMessage(ctx, 'globalMessage', 'settings.importError', { message: error.message }, 'error');
      }
      ctx.rerender();
    };
    reader.readAsText(file);
  },
};

/** Live search handlers for [data-input] elements (no rerender, keeps focus). */
export const inputs = {
  'settings-holiday-search'(ctx, dataset, event, element) {
    const ui = ensureUi(ctx);
    ui.holidaySearch = element.value;
    const query = element.value.trim().toLowerCase();
    let visible = 0;
    for (const row of document.querySelectorAll('#page [data-search]')) {
      const match = !query || row.dataset.search.includes(query);
      row.hidden = !match;
      if (match) visible += 1;
    }
    const empty = document.getElementById('holiday-search-empty');
    if (empty) empty.hidden = visible > 0;
  },
};

/** Reapply the stored holiday search after a rerender. */
export function mount(ctx) {
  const ui = ensureUi(ctx);
  const input = document.querySelector('[data-input="settings-holiday-search"]');
  if (input && ui.holidaySearch) {
    inputs['settings-holiday-search'](ctx, {}, null, input);
  }
}
