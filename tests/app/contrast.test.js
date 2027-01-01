/**
 * WCAG contrast verification for the design tokens in variables.css.
 * Text pairs must reach 4.5:1 (WCAG 2.2 AA, normal text); marker pairs are
 * graphical objects and must reach 3:1 (WCAG 2.2 AA non-text contrast).
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { VACATION_THEMES, RANDOM_PALETTES } from '../../src/app/theme-palettes.js';

const css = readFileSync(
  fileURLToPath(new URL('../../src/styles/variables.css', import.meta.url)),
  'utf8',
);

function parseTheme(selector) {
  const block = css.match(new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`));
  if (!block) throw new Error(`Theme block not found: ${selector}`);
  const tokens = {};
  for (const match of block[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    tokens[match[1]] = match[2];
  }
  return tokens;
}

function luminance(hex) {
  const channels = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  const [r, g, b] = channels.map((value) =>
    value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(foreground, background) {
  const l1 = luminance(foreground);
  const l2 = luminance(background);
  const [lighter, darker] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
}

const TEXT_PAIRS = [
  ['text on background', 'color-text', 'color-bg'],
  ['text on surface', 'color-text', 'color-surface'],
  ['text on surface alt', 'color-text', 'color-surface-alt'],
  ['muted on surface', 'color-muted', 'color-surface'],
  ['muted on background', 'color-muted', 'color-bg'],
  ['muted on surface alt', 'color-muted', 'color-surface-alt'],
  ['primary on surface (links)', 'color-primary', 'color-surface'],
  ['primary on background (footer links)', 'color-primary', 'color-bg'],
  ['primary on primary soft (badges)', 'color-primary', 'color-primary-soft'],
  ['button text on primary', 'color-primary-contrast', 'color-primary'],
  ['button text on primary hover', 'color-primary-contrast', 'color-primary-hover'],
  ['danger on danger soft (alerts)', 'color-danger', 'color-danger-soft'],
  ['danger on surface (danger buttons)', 'color-danger', 'color-surface'],
  ['text on warning soft', 'color-text', 'color-warning-soft'],
  ['text on info soft', 'color-text', 'color-info-soft'],
  ['text on success soft', 'color-text', 'color-success-soft'],
  ['text on day weekend', 'color-text', 'color-day-weekend'],
  ['text on day holiday official', 'color-text', 'color-day-holiday-official'],
  ['text on day holiday free', 'color-text', 'color-day-holiday-free'],
  ['text on day booked', 'color-text', 'color-day-booked'],
  ['text on day recommended', 'color-text', 'color-day-recommended'],
  ['text on day custom', 'color-text', 'color-day-custom'],
];

const MARKER_PAIRS = [
  ['marker weekend', 'color-marker-weekend', 'color-day-weekend'],
  ['marker holiday official', 'color-marker-holiday-official', 'color-day-holiday-official'],
  ['marker holiday free', 'color-marker-holiday-free', 'color-day-holiday-free'],
  ['marker booked', 'color-marker-booked', 'color-day-booked'],
  ['marker recommended', 'color-marker-recommended', 'color-day-recommended'],
  ['marker custom', 'color-marker-custom', 'color-day-custom'],
];

const light = parseTheme(':root');

// Vacation palettes override a subset of the light tokens; everything else
// inherits the light theme, so merge them the same way the browser does.
const themes = {
  light,
  dark: parseTheme("[data-theme='dark']"),
  ...Object.fromEntries(Object.entries(VACATION_THEMES).map(([name, palette]) => [name, { ...light, ...palette }])),
  ...Object.fromEntries(RANDOM_PALETTES.map((palette, index) => [`random-${index + 1}`, { ...light, ...palette }])),
};

describe.each(Object.entries(themes))('%s theme contrast (WCAG 2.2 AA)', (theme, tokens) => {
  for (const [name, foreground, background] of TEXT_PAIRS) {
    it(`${name} reaches 4.5:1`, () => {
      expect(tokens[foreground]).toBeDefined();
      expect(tokens[background]).toBeDefined();
      const ratio = contrastRatio(tokens[foreground], tokens[background]);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    });
  }
  for (const [name, foreground, background] of MARKER_PAIRS) {
    it(`${name} reaches 3:1`, () => {
      const ratio = contrastRatio(tokens[foreground], tokens[background]);
      expect(ratio).toBeGreaterThanOrEqual(3);
    });
  }
});
