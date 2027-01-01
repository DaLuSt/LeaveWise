/**
 * Static completeness checks for ALL supported languages (nl, en, fr, de, es):
 * - every literal translation key used in the application source exists in
 *   every language file (no undefined interface text);
 * - all languages have an identical key set and identical {param} placeholders;
 * - every holiday/region/country nameKey resolves in every language.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lookup, flattenTranslationKeys } from '../../src/i18n/translator.js';
import nl from '../../src/i18n/translations/nl.json';
import en from '../../src/i18n/translations/en.json';
import fr from '../../src/i18n/translations/fr.json';
import de from '../../src/i18n/translations/de.json';
import es from '../../src/i18n/translations/es.json';
import {
  listSupportedCountries,
  getHolidaysForYear,
  getRegionsForCountry,
  getRegionHolidaysForYear,
} from '../../src/countries/registry.js';

const translations = { nl, en, fr, de, es };
const languageCodes = Object.keys(translations);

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

function placeholders(value) {
  return [...String(value).matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
}

describe('translation key completeness', () => {
  it('all literal t(...) keys used in source exist in every language', () => {
    const usedKeys = new Set();
    for (const file of sourceFiles) {
      const content = readFileSync(file, 'utf8');
      for (const match of content.matchAll(/\bt\(\s*'([^']+)'/g)) {
        usedKeys.add(match[1]);
      }
    }
    expect(usedKeys.size).toBeGreaterThan(50);
    for (const key of usedKeys) {
      for (const code of languageCodes) {
        expect(lookup(translations[code], key), `missing ${code} key: ${key}`).toBeDefined();
      }
    }
  });

  it('all languages have an identical key set and placeholders', () => {
    const referenceKeys = flattenTranslationKeys(nl).sort();
    const referenceValues = new Map(
      referenceKeys.map((key) => [key, placeholders(lookup(nl, key)).join(',')]),
    );
    for (const code of languageCodes) {
      const keys = flattenTranslationKeys(translations[code]).sort();
      expect(keys, code).toEqual(referenceKeys);
      for (const key of keys) {
        expect(placeholders(lookup(translations[code], key)).join(','), `${code}: ${key}`)
          .toBe(referenceValues.get(key));
      }
    }
  });

  it('all holiday nameKeys of every country and region exist in every language', () => {
    const nameKeys = new Set();
    for (const { countryCode } of listSupportedCountries()) {
      const regions = getRegionsForCountry(countryCode).map((region) => region.code);
      for (const year of [2024, 2025, 2026]) {
        for (const holiday of getHolidaysForYear(countryCode, year)) {
          nameKeys.add(holiday.nameKey);
        }
        for (const region of regions) {
          for (const holiday of getHolidaysForYear(countryCode, year, { region })) {
            nameKeys.add(holiday.nameKey);
          }
          for (const holiday of getRegionHolidaysForYear(countryCode, region, year)) {
            nameKeys.add(holiday.nameKey);
          }
        }
      }
    }
    expect(nameKeys.size).toBeGreaterThan(20);
    for (const nameKey of nameKeys) {
      for (const code of languageCodes) {
        expect(lookup(translations[code], nameKey), `missing ${code} key: ${nameKey}`).toBeDefined();
      }
    }
  });

  it('all region and country nameKeys exist in every language', () => {
    for (const { countryCode } of listSupportedCountries()) {
      for (const region of getRegionsForCountry(countryCode)) {
        for (const code of languageCodes) {
          expect(lookup(translations[code], region.nameKey), `${code}: ${region.nameKey}`).toBeDefined();
        }
      }
    }
    for (const country of listSupportedCountries()) {
      for (const code of languageCodes) {
        expect(lookup(translations[code], country.nameKey), `${code}: ${country.nameKey}`).toBeDefined();
      }
    }
  });
});
