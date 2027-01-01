/**
 * Service worker for offline use and installable PWA (issue #5).
 *
 * - Precaches the complete app shell (index.html, src/, public/) at install,
 *   so the app works fully offline after the first visit.
 * - Network-first for same-origin GET requests: online users always receive
 *   the latest version; offline users fall back to the cache.
 * - The cache name carries a version; activating a new worker deletes old
 *   caches and claims clients, so updates never get stuck in an old cache.
 *
 * This file is served from the repository root (also on GitHub Pages) so the
 * worker scope covers the whole app, including repository subpaths.
 */
const VERSION = 'v16';
const CACHE_NAME = 'vakantieplanner-' + VERSION;
const SCOPE = self.registration.scope;

// Relative to the service worker location (repository root).
const APP_SHELL_PATHS = [
  '',
  "index.html",
  "public/favicon.svg",
  "public/icon-192.png",
  "public/icon-512.png",
  "public/manifest.json",
  "src/app/application-config.js",
  "src/app/initialization.js",
  "src/app/link-preferences.js",
  "src/app/router.js",
  "src/app/state.js",
  "src/app/theme-palettes.js",
  "src/components/calendar.js",
  "src/components/country-select.js",
  "src/components/dashboard.js",
  "src/components/dom.js",
  "src/components/navigation.js",
  "src/components/privacy.js",
  "src/components/recommendations.js",
  "src/components/settings.js",
  "src/components/statistics.js",
  "src/components/vacation-calculator.js",
  "src/countries/at/config.js",
  "src/countries/at/holidays.js",
  "src/countries/at/regions.js",
  "src/countries/be/config.js",
  "src/countries/be/holidays.js",
  "src/countries/be/regions.js",
  "src/countries/bg/config.js",
  "src/countries/bg/holidays.js",
  "src/countries/ch/config.js",
  "src/countries/ch/holidays.js",
  "src/countries/ch/regions.js",
  "src/countries/country-interface.js",
  "src/countries/cy/config.js",
  "src/countries/cy/holidays.js",
  "src/countries/cz/config.js",
  "src/countries/cz/holidays.js",
  "src/countries/de/config.js",
  "src/countries/de/holidays.js",
  "src/countries/de/regions.js",
  "src/countries/dk/config.js",
  "src/countries/dk/holidays.js",
  "src/countries/ee/config.js",
  "src/countries/ee/holidays.js",
  "src/countries/es/config.js",
  "src/countries/es/holidays.js",
  "src/countries/es/regions.js",
  "src/countries/fi/config.js",
  "src/countries/fi/holidays.js",
  "src/countries/fr/config.js",
  "src/countries/fr/holidays.js",
  "src/countries/fr/regions.js",
  "src/countries/gb/config.js",
  "src/countries/gb/holidays.js",
  "src/countries/gb/regions.js",
  "src/countries/gr/config.js",
  "src/countries/gr/holidays.js",
  "src/countries/hr/config.js",
  "src/countries/hr/holidays.js",
  "src/countries/hu/config.js",
  "src/countries/hu/holidays.js",
  "src/countries/ie/config.js",
  "src/countries/ie/holidays.js",
  "src/countries/is/config.js",
  "src/countries/is/holidays.js",
  "src/countries/it/config.js",
  "src/countries/it/holidays.js",
  "src/countries/li/config.js",
  "src/countries/li/holidays.js",
  "src/countries/lt/config.js",
  "src/countries/lt/holidays.js",
  "src/countries/lu/config.js",
  "src/countries/lu/holidays.js",
  "src/countries/lv/config.js",
  "src/countries/lv/holidays.js",
  "src/countries/mt/config.js",
  "src/countries/mt/holidays.js",
  "src/countries/nl/config.js",
  "src/countries/nl/holidays.js",
  "src/countries/nl/regions.js",
  "src/countries/nl/rules.js",
  "src/countries/no/config.js",
  "src/countries/no/holidays.js",
  "src/countries/pl/config.js",
  "src/countries/pl/holidays.js",
  "src/countries/pt/config.js",
  "src/countries/pt/holidays.js",
  "src/countries/pt/municipalities.js",
  "src/countries/pt/regions.js",
  "src/countries/registry.js",
  "src/countries/ro/config.js",
  "src/countries/ro/holidays.js",
  "src/countries/se/config.js",
  "src/countries/se/holidays.js",
  "src/countries/shared/holiday-schema.js",
  "src/countries/si/config.js",
  "src/countries/si/holidays.js",
  "src/countries/sk/config.js",
  "src/countries/sk/holidays.js",
  "src/countries/tr/config.js",
  "src/countries/tr/holidays.js",
  "src/engine/date-utils.js",
  "src/engine/easter-calculator.js",
  "src/engine/holiday-engine.js",
  "src/engine/islamic-calendar.js",
  "src/engine/optimization-engine.js",
  "src/engine/planning-preferences.js",
  "src/engine/portfolio-optimizer.js",
  "src/engine/ranking-engine.js",
  "src/engine/vacation-calculator.js",
  "src/engine/working-day-engine.js",
  "src/i18n/index.js",
  "src/i18n/locale-config.js",
  "src/i18n/translations/de.json",
  "src/i18n/translations/en.json",
  "src/i18n/translations/es.json",
  "src/i18n/translations/fr.json",
  "src/i18n/translations/nl.json",
  "src/i18n/translator.js",
  "src/main.js",
  "src/services/export-service.js",
  "src/services/import-service.js",
  "src/services/plan-share-service.js",
  "src/services/planning-service.js",
  "src/services/storage-service.js",
  "src/styles/calendar.css",
  "src/styles/components.css",
  "src/styles/dashboard.css",
  "src/styles/main.css",
  "src/styles/responsive.css",
  "src/styles/variables.css",
];

const APP_SHELL = APP_SHELL_PATHS.map((path) => new URL(path, SCOPE).href);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('vakantieplanner-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first: online users get the latest version; offline users get
  // the cache, with index.html as fallback for navigations.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then((cached) => {
          if (cached) return cached;
          if (request.mode === 'navigate') {
            return caches.match(new URL('index.html', SCOPE).href);
          }
          return Response.error();
        }),
      ),
  );
});
