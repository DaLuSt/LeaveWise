/**
 * Application initialization: load persisted state, initialize translations,
 * apply theme and document language.
 */

import { loadState } from '../services/storage-service.js';
import { initializeI18n } from '../i18n/index.js';

/**
 * Apply the theme setting to the document root.
 * @param {string} theme 'light' | 'dark' | 'system'
 */
export function applyTheme(theme) {
  if (theme === 'system') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', theme);
  }
}

/**
 * @returns {Promise<{state: Object, translator: Object, recovered: boolean, error?: string}>}
 */
export async function initializeApplication() {
  const stored = loadState();
  const translator = await initializeI18n(stored.state.settings.language);
  applyTheme(stored.state.settings.theme);
  document.documentElement.lang = stored.state.settings.language;
  return {
    state: stored.state,
    translator,
    recovered: stored.recovered,
    error: stored.error,
  };
}
