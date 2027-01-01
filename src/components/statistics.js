/**
 * Statistics panel, rendered inside the dashboard from real calculated data.
 */

import { esc } from './dom.js';

/** @returns {string} statistics HTML */
export function renderStatistics(ctx, data) {
  const items = [
    {
      label: ctx.t('statistics.freeDaysTotal'),
      value: ctx.fmtNum(data.totalFreeDaysFromBookings),
    },
    {
      label: ctx.t('statistics.leaveUsedTotal'),
      value: ctx.fmtNum(data.balance.used + data.balance.planned),
    },
    {
      label: ctx.t('statistics.averageEfficiency'),
      value: data.efficiency === null ? `–` : ctx.fmtNum(data.efficiency),
    },
    {
      label: ctx.t('statistics.monthsWithLeave'),
      value: ctx.fmtNum(data.monthsWithLeave),
    },
  ];
  return `<section class="statistics" aria-label="${esc(ctx.t('statistics.title'))}">
    <h2>${esc(ctx.t('statistics.title'))}</h2>
    <dl class="statistics-grid">
      ${items
        .map(
          (item) => `<div class="stat-item">
            <dt>${esc(item.label)}</dt>
            <dd>${esc(item.value)}</dd>
          </div>`,
        )
        .join('')}
    </dl>
  </section>`;
}

export const actions = {};
export const forms = {};
export const changes = {};
