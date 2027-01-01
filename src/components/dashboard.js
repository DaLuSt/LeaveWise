/**
 * Dashboard: balances, best opportunities, annual overview, efficiency and
 * upcoming opportunities. All values are calculated from real state.
 */

import { getDashboardData, getRecommendations } from '../services/planning-service.js';
import { ROUTES } from '../app/router.js';
import { SUPPORTED_LANGUAGES } from '../i18n/locale-config.js';
import { listSupportedCountries } from '../countries/registry.js';
import { esc, renderMessage } from './dom.js';
import { renderStatistics } from './statistics.js';

function summaryCard(label, value, modifier = '') {
  return `<div class="card summary-card ${modifier}">
    <span class="summary-label">${esc(label)}</span>
    <span class="summary-value">${esc(value)}</span>
  </div>`;
}

function opportunityCard(ctx, candidate) {
  return `<article class="card opportunity-card">
    <h3>${esc(ctx.dateRange(candidate.startDate, candidate.endDate))}</h3>
    <p>
      <strong>${esc(ctx.fmtNum(candidate.totalDays))}</strong> ${esc(ctx.t('common.freeDays'))} ·
      <strong>${esc(ctx.fmtNum(candidate.leaveDays))}</strong> ${esc(ctx.t('common.leaveDays'))}
    </p>
    ${candidate.zeroLeave ? `<span class="badge badge-free">${esc(ctx.t('calculator.zeroLeaveBadge'))}</span>` : ''}
  </article>`;
}

/** @returns {string} dashboard HTML */
export function render(ctx) {
  const state = ctx.state;
  const data = getDashboardData(state, ctx.todayISO);
  const bestOpportunities = getRecommendations(state, { strategy: 'MAX_CONSECUTIVE', limit: 3 }).items;
  const isFirstRun = state.bookings.length === 0 && state.settings.alreadyUsedDays === 0;
  const year = state.settings.year;

  const cards = [
    summaryCard(ctx.t('dashboard.totalAllowance'), ctx.fmtNum(data.balance.allowance)),
    summaryCard(ctx.t('dashboard.usedDays'), ctx.fmtNum(data.balance.used)),
    summaryCard(ctx.t('dashboard.plannedDays'), ctx.fmtNum(data.balance.planned)),
    summaryCard(ctx.t('dashboard.remainingDays'), ctx.fmtNum(data.balance.remaining), 'highlight'),
    summaryCard(ctx.t('dashboard.configuredHolidays'), ctx.fmtNum(data.configuredHolidays)),
  ].join('');

  // Lead with the single most useful answer instead of a row of equal cards.
  const bestPeriodValue = data.bestPeriod
    ? ctx.dateRange(data.bestPeriod.startDate, data.bestPeriod.endDate)
    : ctx.t('dashboard.bestPeriodEmpty');
  const bestPeriodHint = data.bestPeriod
    ? `<p class="muted small">${esc(
        ctx.t('dashboard.bestPeriodHint', {
          days: ctx.fmtNum(data.bestPeriod.totalDays),
          leave: ctx.fmtNum(data.bestPeriod.leaveDays),
        }),
      )}</p>`
    : '';
  const bestPeriodFeatured = `
    <section class="card summary-card-featured" aria-label="${esc(ctx.t('dashboard.bestPeriod'))}">
      <span class="summary-label">${esc(ctx.t('dashboard.bestPeriod'))}</span>
      <span class="summary-value">${esc(bestPeriodValue)}</span>
      ${bestPeriodHint}
    </section>`;

  const monthlyRows = data.monthly
    .map((month) => {
      const leavePercentage = data.balance.planned > 0 ? Math.min(100, (month.bookedLeave / data.balance.planned) * 100) : 0;
      return `<tr>
        <th scope="row">${esc(ctx.monthName(year, month.month))}</th>
        <td>${esc(ctx.fmtNum(month.bookedLeave))}</td>
        <td>${esc(ctx.fmtNum(month.holidays))}</td>
        <td>${esc(ctx.fmtNum(month.freeDays))}</td>
        <td class="bar-cell"><span class="bar" style="width:${leavePercentage}%"></span></td>
      </tr>`;
    })
    .join('');

  return `
    <div class="page-heading">
      <h1>${esc(ctx.t('dashboard.title'))}</h1>
      <p class="muted">${esc(ctx.t('dashboard.subtitle'))}</p>
    </div>
    <section class="card quick-settings" aria-label="${esc(ctx.t('settings.general'))}">
      <div class="form-grid">
        <label>${esc(ctx.t('settings.language'))}
          <select data-change="settings-language">
            ${SUPPORTED_LANGUAGES.map(
              (language) => `<option value="${language.code}" ${state.settings.language === language.code ? 'selected' : ''}>${esc(language.label)}</option>`,
            ).join('')}
          </select>
        </label>
        <label>${esc(ctx.t('settings.country'))}
          <select data-change="settings-country">
            ${listSupportedCountries()
              .map(
                (country) => `<option value="${country.countryCode}" ${state.settings.country === country.countryCode ? 'selected' : ''}>${esc(ctx.t(country.nameKey))}</option>`,
              )
              .join('')}
          </select>
        </label>
      </div>
    </section>
    ${renderMessage(ctx)}
    ${isFirstRun ? `<div class="alert alert-info onboarding">
      <h2>${esc(ctx.t('dashboard.onboardingTitle'))}</h2>
      <p>${esc(ctx.t('dashboard.onboardingText'))}</p>
      <a class="button button-primary" href="${ROUTES.settings}">${esc(ctx.t('dashboard.onboardingCta'))}</a>
    </div>` : ''}
    ${bestPeriodFeatured}
    <section class="summary-grid" aria-label="${esc(ctx.t('dashboard.overview'))}">${cards}</section>

    <section class="dashboard-section">
      <div class="section-heading">
        <h2>${esc(ctx.t('dashboard.bestOpportunities'))}</h2>
        <a href="${ROUTES.recommendations}">${esc(ctx.t('dashboard.viewAll'))}</a>
      </div>
      <div class="opportunity-grid">
        ${bestOpportunities.length > 0 ? bestOpportunities.map((candidate) => opportunityCard(ctx, candidate)).join('') : `<p class="muted">${esc(ctx.t('recommendations.noRecommendations'))}</p>`}
      </div>
    </section>

    <div class="dashboard-columns">
      <section class="dashboard-section">
        <h2>${esc(ctx.t('dashboard.annualOverview'))}</h2>
        <div class="table-wrapper">
          <table class="table monthly-table">
            <thead>
              <tr>
                <th scope="col">${esc(ctx.t('common.month'))}</th>
                <th scope="col">${esc(ctx.t('dashboard.leaveDaysBooked'))}</th>
                <th scope="col">${esc(ctx.t('dashboard.holidays'))}</th>
                <th scope="col">${esc(ctx.t('dashboard.freeDays'))}</th>
                <th scope="col"><span class="visually-hidden">${esc(ctx.t('dashboard.leaveDaysBooked'))}</span></th>
              </tr>
            </thead>
            <tbody>${monthlyRows}</tbody>
          </table>
        </div>
      </section>

      <section class="dashboard-section">
        <h2>${esc(ctx.t('dashboard.vacationEfficiency'))}</h2>
        ${data.efficiency === null
          ? `<p class="muted">${esc(ctx.t('dashboard.noBookingsYet'))}</p>`
          : `<p class="efficiency-value">${esc(ctx.fmtNum(data.efficiency))}</p>`}
        <p class="muted small">${esc(ctx.t('dashboard.efficiencyHelp'))}</p>
        ${renderStatistics(ctx, data)}
      </section>
    </div>

    <section class="dashboard-section">
      <h2>${esc(ctx.t('dashboard.upcomingOpportunities'))}</h2>
      <div class="opportunity-grid">
        ${data.upcoming.length > 0 ? data.upcoming.map((candidate) => opportunityCard(ctx, candidate)).join('') : `<p class="muted">${esc(ctx.t('recommendations.noRecommendations'))}</p>`}
      </div>
    </section>`;
}

export const actions = {};
export const forms = {};
export const changes = {};
