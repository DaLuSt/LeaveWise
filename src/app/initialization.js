/**
 * Application initialization: load persisted state, initialize translations,
 * apply theme and document language.
 */

import { loadState } from '../services/storage-service.js';
import { initializeI18n } from '../i18n/index.js';
import { VACATION_THEMES, RANDOM_PALETTES, clearThemeVariables, applyPalette } from './theme-palettes.js';

let activeRandomPalette = null;
let randomThemeActive = false;

/**
 * Apply the theme setting to the document root. Light/dark/system are handled
 * by variables.css; snow/beach/mountain and random palettes are applied as
 * inline variables. The random palette is memoized so re-renders stay stable.
 * @param {string} theme theme option from THEME_OPTIONS
 */
export function applyTheme(theme) {
  const root = document.documentElement;
  clearThemeVariables(root);
  if (theme === 'system') {
    root.removeAttribute('data-theme');
    randomThemeActive = false;
    return;
  }
  if (theme === 'random') {
    if (!randomThemeActive || !activeRandomPalette) {
      activeRandomPalette = RANDOM_PALETTES[Math.floor(Math.random() * RANDOM_PALETTES.length)];
      randomThemeActive = true;
    }
    applyPalette(root, activeRandomPalette);
    root.setAttribute('data-theme', 'random');
    return;
  }
  randomThemeActive = false;
  const palette = VACATION_THEMES[theme];
  if (palette) applyPalette(root, palette);
  root.setAttribute('data-theme', theme);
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
