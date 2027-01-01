/**
 * Main navigation with localized labels and active-route indication.
 */

import { ROUTES } from '../app/router.js';
import { esc } from './dom.js';

const NAV_ITEMS = [
  { route: 'dashboard', labelKey: 'navigation.dashboard' },
  { route: 'calendar', labelKey: 'navigation.calendar' },
  { route: 'calculator', labelKey: 'navigation.calculator' },
  { route: 'recommendations', labelKey: 'navigation.recommendations' },
  { route: 'settings', labelKey: 'navigation.settings' },
];

/** @returns {string} navigation HTML */
export function renderNavigation(ctx, route) {
  const items = NAV_ITEMS.map((item) => {
    const active = item.route === route;
    return `<li>
      <a href="${ROUTES[item.route]}" ${active ? 'class="active" aria-current="page"' : ''}>${esc(ctx.t(item.labelKey))}</a>
    </li>`;
  }).join('');
  return `<header class="app-header">
    <div class="container header-inner">
      <a class="brand" href="${ROUTES.dashboard}">
        <span class="brand-mark" aria-hidden="true">✈</span>
        <span class="brand-text">
          <strong>${esc(ctx.t('app.name'))}</strong>
          <small>${esc(ctx.t('app.tagline'))}</small>
        </span>
      </a>
      <nav aria-label="${esc(ctx.t('navigation.dashboard'))}">
        <ul class="nav-list">${items}</ul>
      </nav>
    </div>
  </header>`;
}

export const actions = {};
export const forms = {};
export const changes = {};
