import { describe, it, expect } from 'vitest';
import {
  THEME_OPTIONS,
  VACATION_THEMES,
  RANDOM_PALETTES,
  getSeasonForDate,
  getSeasonalTheme,
} from '../../src/app/theme-palettes.js';

describe('vacation themes', () => {
  it('offers light, dark, system and the vacation themes', () => {
    expect(THEME_OPTIONS).toEqual(['light', 'dark', 'system', 'seasonal', 'snow', 'beach', 'mountain', 'random']);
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

  it('maps each season to a stable default palette', () => {
    expect(getSeasonForDate('2026-01-15')).toBe('winter');
    expect(getSeasonForDate('2026-04-15')).toBe('spring');
    expect(getSeasonForDate('2026-07-15')).toBe('summer');
    expect(getSeasonForDate('2026-10-15')).toBe('autumn');
    expect(getSeasonalTheme('2026-01-15')).toBe('snow');
    expect(getSeasonalTheme('2026-04-15')).toBe('light');
    expect(getSeasonalTheme('2026-07-15')).toBe('beach');
    expect(getSeasonalTheme('2026-10-15')).toBe('mountain');
  });

  it('rejects invalid dates instead of choosing a misleading season', () => {
    expect(() => getSeasonForDate('not-a-date')).toThrow(/Invalid ISO date/);
  });
});
