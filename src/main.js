/**
 * Application entry point: initialization, routing, event delegation.
 */

import { initializeApplication, applyTheme } from './app/initialization.js';
import { createStore } from './app/state.js';
import { saveState } from './services/storage-service.js';
import { ROUTES, getRouteFromHash, onRouteChange, navigate } from './app/router.js';
import { APPLICATION_CONFIG } from './app/application-config.js';
import { toISODate } from './engine/date-utils.js';
import { readLinkPreferences, buildShareUrl, syncUrlWithState } from './app/link-preferences.js';
import { createFormatters, renderMessage, esc } from './components/dom.js';
import { renderNavigation } from './components/navigation.js';
import * as dashboard from './components/dashboard.js';
import * as calendar from './components/calendar.js';
import * as calculator from './components/vacation-calculator.js';
import * as recommendations from './components/recommendations.js';
import * as settings from './components/settings.js';
import * as privacy from './components/privacy.js';
import { inputs as countrySelectInputs } from './components/country-select.js';

const PAGES = { dashboard, calendar, calculator, recommendations, settings, privacy };

const actionHandlers = {};
const formHandlers = {};
const changeHandlers = {};
const inputHandlers = {};
for (const component of Object.values(PAGES)) {
  Object.assign(actionHandlers, component.actions || {});
  Object.assign(formHandlers, component.forms || {});
  Object.assign(changeHandlers, component.changes || {});
  Object.assign(inputHandlers, component.inputs || {});
}
Object.assign(inputHandlers, countrySelectInputs);

async function main() {
  const app = document.getElementById('app');
  const initialized = await initializeApplication();
  let { translator } = initialized;
  const store = createStore({
    initialState: initialized.state,
    onChange: (state) => saveState(state),
  });

  // Shareable links can carry the interface language and country
  // (?lang=…&country=…); supported values override the stored settings once
  // and are persisted like any other setting. Language and country stay
  // independent.
  const linkPrefs = readLinkPreferences(window.location.search);
  if (linkPrefs.language || linkPrefs.country) {
    store.setState((state) => ({
      ...state,
      settings: {
        ...state.settings,
        ...(linkPrefs.language ? { language: linkPrefs.language } : {}),
        ...(linkPrefs.country ? { country: linkPrefs.country, region: '' } : {}),
      },
    }));
    if (linkPrefs.language) translator.setLanguage(linkPrefs.language);
  }

  const ctx = {
    store,
    ui: {},
    todayISO: toISODate(new Date()),
    get state() {
      return store.getState();
    },
    get lang() {
      return translator.getLanguage();
    },
    t(key, params) {
      return translator.t(key, params);
    },
    updateState(updater) {
      store.setState(updater);
      renderRoute();
    },
    setLanguage(language) {
      translator.setLanguage(language);
      store.setState((state) => ({
        ...state,
        settings: { ...state.settings, language },
      }));
      syncUrlWithState(store.getState());
      renderRoute();
    },
    rerender() {
      renderRoute();
    },
    navigate,
  };
  Object.assign(ctx, createFormatters(ctx));

  function renderRoute() {
    const route = getRouteFromHash(window.location.hash);
    const page = PAGES[route] || PAGES.dashboard;
    document.documentElement.lang = ctx.lang;
    document.title = `${ctx.t('app.name')} · ${ctx.t(`navigation.${route}`)}`;
    const skipLink = document.querySelector('.skip-link');
    if (skipLink) skipLink.textContent = ctx.t('app.skipToContent');
    applyTheme(ctx.state.settings.theme);
    app.innerHTML = `
      ${renderNavigation(ctx, route)}
      <main id="page" class="container page" tabindex="-1">
        ${renderMessage(ctx, 'globalMessage')}
        ${page.render(ctx)}
      </main>
      <footer class="app-footer container">
        <small>${ctx.t('settings.disclaimer')}</small>
        <small><a href="${ROUTES.privacy}">${esc(ctx.t('privacy.link'))}</a></small>
        <small><a class="sponsor-link" href="${APPLICATION_CONFIG.sponsorUrl}"><span aria-hidden="true">♥</span> ${esc(ctx.t('app.sponsor'))}</a></small>
        <small><a class="coffee-link" href="${APPLICATION_CONFIG.coffeeUrl}"><span aria-hidden="true">☕</span> ${esc(ctx.t('app.buyMeACoffee'))}</a></small>
        <small><button type="button" class="button button-small" data-action="share-site">${esc(ctx.t('app.shareSite'))}</button></small>
      </footer>`;
    if (page.mount) page.mount(ctx);
  }

  async function shareSite() {
    const url = buildShareUrl(window.location.href, ctx.state.settings.language, ctx.state.settings.country);
    try {
      await navigator.clipboard.writeText(url);
      ctx.ui.globalMessage = { textKey: 'app.shareCopied', type: 'info' };
    } catch {
      ctx.ui.globalMessage = { textKey: 'app.shareError', params: { url }, type: 'error' };
    }
    renderRoute();
  }

  app.addEventListener('click', (event) => {
    const element = event.target.closest('[data-action]');
    if (!element) return;
    const handler = actionHandlers[element.dataset.action];
    if (handler) {
      event.preventDefault();
      handler(ctx, element.dataset, event, element);
    } else if (element.dataset.action === 'share-site') {
      event.preventDefault();
      shareSite();
    }
  });

  app.addEventListener('submit', (event) => {
    const form = event.target.closest('form[data-form]');
    if (!form) return;
    event.preventDefault();
    const handler = formHandlers[form.dataset.form];
    if (handler) handler(ctx, form, event);
  });

  app.addEventListener('input', (event) => {
    const element = event.target.closest('[data-input]');
    if (!element) return;
    const handler = inputHandlers[element.dataset.input];
    if (handler) handler(ctx, element.dataset, event, element);
  });

  app.addEventListener('change', (event) => {
    const element = event.target.closest('[data-change]');
    if (!element) return;
    const handler = changeHandlers[element.dataset.change];
    if (handler) handler(ctx, element.dataset, event, element);
  });

  onRouteChange(() => renderRoute());

  if (initialized.recovered) {
    ctx.ui.globalMessage = {
      textKey: 'errors.storageCorrupted',
      type: 'error',
    };
  }
  if (!window.location.hash) {
    window.location.hash = '#/dashboard';
  }
  renderRoute();
}

main().catch((error) => {
  const app = document.getElementById('app');
  app.innerHTML = `<main class="container page"><div class="alert alert-error" role="alert">${error.message}</div></main>`;
});

// Offline support and installable PWA (issue #5). The worker is served from
// the repository root so its scope covers the app, including GitHub Pages
// subpaths. Registration is best effort: the app works without it too.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(new URL('../sw.js', import.meta.url).href).catch(() => {});
  });
}
