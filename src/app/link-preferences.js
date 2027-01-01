/**
 * Shareable link preferences.
 *
 * The interface language and country can travel with the site link as query
 * parameters (?lang=…&country=…), so a shared link opens with the same
 * language and holiday country as the sender. Language and country remain
 * independent settings; unsupported or unknown values are ignored.
 */

import { isLanguageSupported } from '../i18n/locale-config.js';
import { isCountrySupported } from '../countries/registry.js';

/**
 * Read and validate link preferences from a query string.
 * @param {string} [search] query string including the leading '?'
 * @returns {{language?: string, country?: string}} supported preferences
 */
export function readLinkPreferences(search = '') {
  const params = new URLSearchParams(search);
  const preferences = {};
  const language = params.get('lang');
  const country = params.get('country');
  if (language && isLanguageSupported(language)) preferences.language = language;
  if (country && isCountrySupported(country)) preferences.country = country;
  return preferences;
}

/**
 * Build an absolute site URL that carries language and country.
 * @param {string} baseUrl current page URL
 * @param {string} language interface language code
 * @param {string} country ISO country code
 * @returns {string} shareable URL
 */
export function buildShareUrl(baseUrl, language, country) {
  const url = new URL(baseUrl);
  url.searchParams.set('lang', language);
  url.searchParams.set('country', country);
  return url.toString();
}

/**
 * Keep the address bar in sync with the current language and country so that
 * copying the link from the browser also shares the preferences. No-op
 * outside the browser (tests, SSR).
 * @param {Object} state application state
 */
export function syncUrlWithState(state) {
  if (typeof window === 'undefined' || !window.history) return;
  const url = new URL(window.location.href);
  url.searchParams.set('lang', state.settings.language);
  url.searchParams.set('country', state.settings.country);
  window.history.replaceState(null, '', url.toString());
}
