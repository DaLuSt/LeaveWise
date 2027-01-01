/**
 * Vacation themes on top of the light/dark/system settings.
 *
 * Each palette overrides a curated subset of the design tokens from
 * variables.css; everything not listed inherits the light theme, so the
 * semantic day/marker colors keep their tested values. All palettes use a
 * dark text color on light surfaces and a dark primary with white contrast
 * text, which keeps the WCAG 2.2 AA pairs in tests/app/contrast.test.js green.
 *
 * The 'random' theme picks one of the curated RANDOM_PALETTES at random;
 * applyTheme memoizes the choice so re-renders do not flicker.
 */

import { isValidISODate } from '../engine/date-utils.js';

export const THEME_OPTIONS = Object.freeze([
  'light',
  'dark',
  'system',
  'seasonal',
  'snow',
  'beach',
  'mountain',
  'random',
]);

export const SEASON_THEME_MAP = Object.freeze({
  winter: 'snow',
  spring: 'light',
  summer: 'beach',
  autumn: 'mountain',
});

export function getSeasonForDate(iso) {
  if (!isValidISODate(iso)) throw new Error(`Invalid ISO date: ${iso}`);
  const month = Number(iso.slice(5, 7));
  if (month === 12 || month <= 2) return 'winter';
  if (month <= 5) return 'spring';
  if (month <= 8) return 'summer';
  return 'autumn';
}

export function getSeasonalTheme(iso) {
  return SEASON_THEME_MAP[getSeasonForDate(iso)];
}

/** @returns {Object<string,string>} token map (names without the -- prefix) */
export const VACATION_THEMES = Object.freeze({
  snow: {
    'color-bg': '#f4f8fc',
    'color-surface': '#ffffff',
    'color-surface-alt': '#eef4fa',
    'color-text': '#16283c',
    'color-muted': '#4a5f75',
    'color-primary': '#0b5f8a',
    'color-primary-hover': '#084a6b',
    'color-primary-contrast': '#ffffff',
    'color-primary-soft': '#dcecf7',
    'color-border': '#d5e2ee',
  },
  beach: {
    'color-bg': '#fdf6ec',
    'color-surface': '#fffdf8',
    'color-surface-alt': '#f9efe0',
    'color-text': '#33261a',
    'color-muted': '#6b5842',
    'color-primary': '#0f6f73',
    'color-primary-hover': '#0a5457',
    'color-primary-contrast': '#ffffff',
    'color-primary-soft': '#d9efe9',
    'color-border': '#ecdfc8',
  },
  mountain: {
    'color-bg': '#f2f4f1',
    'color-surface': '#ffffff',
    'color-surface-alt': '#e9ede8',
    'color-text': '#1c2b24',
    'color-muted': '#4c5f54',
    'color-primary': '#2f5d3a',
    'color-primary-hover': '#234526',
    'color-primary-contrast': '#ffffff',
    'color-primary-soft': '#dfe9dc',
    'color-border': '#d8ded6',
  },
});

/** Curated vacation palettes for the 'random' theme. */
export const RANDOM_PALETTES = Object.freeze([
  {
    // Sunset
    'color-bg': '#fdf3ec',
    'color-surface': '#fffaf5',
    'color-surface-alt': '#f9e9dc',
    'color-text': '#33202e',
    'color-muted': '#6d4a5c',
    'color-primary': '#9c3d54',
    'color-primary-hover': '#7c2f42',
    'color-primary-contrast': '#ffffff',
    'color-primary-soft': '#f6dfe4',
    'color-border': '#eed6cc',
  },
  {
    // Tropical
    'color-bg': '#eefaf6',
    'color-surface': '#ffffff',
    'color-surface-alt': '#e2f5ee',
    'color-text': '#10302a',
    'color-muted': '#3f6157',
    'color-primary': '#0b6e4f',
    'color-primary-hover': '#084f38',
    'color-primary-contrast': '#ffffff',
    'color-primary-soft': '#d3ecdf',
    'color-border': '#cfe6dc',
  },
  {
    // Lavender dusk
    'color-bg': '#f6f3fb',
    'color-surface': '#ffffff',
    'color-surface-alt': '#efeaf7',
    'color-text': '#241a38',
    'color-muted': '#554a70',
    'color-primary': '#5b3e9e',
    'color-primary-hover': '#452e7d',
    'color-primary-contrast': '#ffffff',
    'color-primary-soft': '#e6ddf5',
    'color-border': '#ddd4ec',
  },
]);

const ALL_VARIABLES = [
  ...new Set(
    [...Object.values(VACATION_THEMES), ...RANDOM_PALETTES].flatMap((palette) => Object.keys(palette)),
  ),
];

/** Remove inline theme variables from the document root. */
export function clearThemeVariables(root) {
  for (const name of ALL_VARIABLES) root.style.removeProperty(`--${name}`);
}

/** Apply a palette as inline CSS variables on the document root. */
export function applyPalette(root, palette) {
  for (const [name, value] of Object.entries(palette)) {
    root.style.setProperty(`--${name}`, value);
  }
}
