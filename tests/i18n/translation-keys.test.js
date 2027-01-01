/**
 * Static completeness checks:
 * - every literal translation key used in the application source exists in
 *   both nl.json and en.json (no undefined interface text);
 * - every holiday/region/country nameKey resolves in both languages.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lookup } from '../../src/i18n/translator.js';
import nl from '../../src/i18n/translations/nl.json';
import en from '../../src/i18n/translations/en.json';
import { getDutchHolidays } from '../../src/countries/nl/holidays.js';
import { nlRegions } from '../../src/countries/nl/regions.js';
import { listSupportedCountries } from '../../src/countries/registry.js';

const srcRoot = fileURLToPath(new URL('../../src/', import.meta.url));

function collectJsFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      files.push(...collectJsFiles(path));
    } else if (path.endsWith('.js')) {
      files.push(path);
    }
  }
  return files;
}

const sourceFiles = collectJsFiles(srcRoot);

describe('translation key completeness', () => {
  it('all literal t(...) keys used in source exist in nl and en', () => {
    const usedKeys = new Set();
    for (const file of sourceFiles) {
      const content = readFileSync(file, 'utf8');
      for (const match of content.matchAll(/\bt\(\s*'([^']+)'/g)) {
        usedKeys.add(match[1]);
      }
    }
    expect(usedKeys.size).toBeGreaterThan(50);
    for (const key of usedKeys) {
      expect(lookup(nl, key), `missing nl key: ${key}`).toBeDefined();
      expect(lookup(en, key), `missing en key: ${key}`).toBeDefined();
    }
  });

  it('all holiday nameKeys exist in both languages', () => {
    for (const year of [2024, 2025, 2026]) {
      for (const holiday of getDutchHolidays(year)) {
        expect(lookup(nl, holiday.nameKey), `nl: ${holiday.nameKey}`).toBeDefined();
        expect(lookup(en, holiday.nameKey), `en: ${holiday.nameKey}`).toBeDefined();
      }
    }
  });

  it('all region and country nameKeys exist in both languages', () => {
    for (const region of nlRegions) {
      expect(lookup(nl, region.nameKey)).toBeDefined();
      expect(lookup(en, region.nameKey)).toBeDefined();
    }
    for (const country of listSupportedCountries()) {
      expect(lookup(nl, country.nameKey)).toBeDefined();
      expect(lookup(en, country.nameKey)).toBeDefined();
    }
  });
});
