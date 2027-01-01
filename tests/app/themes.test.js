import { describe, it, expect } from 'vitest';
import { THEME_OPTIONS, VACATION_THEMES, RANDOM_PALETTES } from '../../src/app/theme-palettes.js';

describe('vacation themes', () => {
  it('offers light, dark, system and the vacation themes', () => {
    expect(THEME_OPTIONS).toEqual(['light', 'dark', 'system', 'snow', 'beach', 'mountain', 'random']);
  });

  it('provides snow, beach and mountain palettes', () => {
    expect(Object.keys(VACATION_THEMES)).toEqual(['snow', 'beach', 'mountain']);
  });

  it('provides multiple curated random palettes', () => {
    expect(RANDOM_PALETTES.length).toBeGreaterThanOrEqual(3);
  });

  it('uses only six-digit hex colors in every palette', () => {
    for (const palette of [...Object.values(VACATION_THEMES), ...RANDOM_PALETTES]) {
      for (const value of Object.values(palette)) {
        expect(value).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });

  it('overrides the core surface, text and primary tokens in every palette', () => {
    for (const palette of [...Object.values(VACATION_THEMES), ...RANDOM_PALETTES]) {
      for (const token of ['color-bg', 'color-surface', 'color-text', 'color-primary', 'color-primary-contrast']) {
        expect(palette[token]).toBeDefined();
      }
    }
  });
});
