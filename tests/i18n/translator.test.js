import { describe, it, expect } from 'vitest';
import { Translator, lookup, flattenTranslationKeys, interpolate } from '../../src/i18n/translator.js';
import { formatDate, formatCurrency, getLocale, isLanguageSupported, SUPPORTED_LANGUAGES } from '../../src/i18n/locale-config.js';
import {
  getHolidaysForYear,
  getRegionsForCountry,
  listSupportedCountries,
} from '../../src/countries/registry.js';
import nl from '../../src/i18n/translations/nl.json';
import en from '../../src/i18n/translations/en.json';
import fr from '../../src/i18n/translations/fr.json';
import de from '../../src/i18n/translations/de.json';
import es from '../../src/i18n/translations/es.json';

const translations = { nl, en, fr, de, es };
const languageCodes = Object.keys(translations);

describe('translator', () => {
  it('defaults to Dutch', () => {
    const translator = new Translator(translations);
    expect(translator.getLanguage()).toBe('nl');
    expect(translator.t('app.name')).toBe('Vakantieplanner');
    expect(translator.t('navigation.dashboard')).toBe('Dashboard');
  });

  it('switches languages', () => {
    const translator = new Translator(translations);
    translator.setLanguage('en');
    expect(translator.t('app.name')).toBe('Holiday Optimizer');
    translator.setLanguage('fr');
    expect(translator.t('navigation.settings')).toBe('Paramètres');
    translator.setLanguage('de');
    expect(translator.t('navigation.settings')).toBe('Einstellungen');
    translator.setLanguage('es');
    expect(translator.t('navigation.settings')).toBe('Ajustes');
    expect(() => translator.setLanguage('xx')).toThrow(/Unsupported language/);
  });

  it('translates every key in every supported language', () => {
    const translator = new Translator(translations);
    for (const code of languageCodes) {
      translator.setLanguage(code);
      for (const key of flattenTranslationKeys(translations[code])) {
        expect(translator.t(key), `${code}: ${key}`).not.toBe(key);
      }
    }
  });

  it('falls back to the fallback language for missing keys', () => {
    const partial = new Translator(
      { nl: { a: { b: 'x' } }, en: { a: { b: 'y', c: 'z' } } },
      { currentLanguage: 'nl', fallbackLanguage: 'en' },
    );
    expect(partial.t('a.b')).toBe('x');
    expect(partial.t('a.c')).toBe('z');
  });

  it('never returns undefined for missing keys', () => {
    const translator = new Translator(translations);
    expect(translator.t('does.not.exist')).toBe('does.not.exist');
    expect(translator.t('does.not.exist')).not.toBeUndefined();
  });

  it('interpolates parameters', () => {
    const translator = new Translator({
      nl: { msg: 'Hallo {name}, je hebt {count} dagen.' },
      en: { msg: 'Hello {name}, you have {count} days.' },
    });
    expect(translator.t('msg', { name: 'San', count: 3 })).toBe('Hallo San, je hebt 3 dagen.');
    expect(interpolate('Hi {name}', {})).toBe('Hi {name}');
  });

  it('looks up nested keys and flattens key lists', () => {
    expect(lookup(nl, 'dashboard.title')).toBe('Dashboard');
    expect(lookup(nl, 'dashboard.missing')).toBeUndefined();
    const nlKeys = flattenTranslationKeys(nl).sort();
    expect(nlKeys.length).toBeGreaterThan(100);
  });
});

describe('language and country independence', () => {
  it('language switching never changes holiday calculations', () => {
    for (const { countryCode } of listSupportedCountries()) {
      const regions = getRegionsForCountry(countryCode);
      const regionCases = [{}, ...regions.map((region) => ({ region: region.code }))];
      for (const options of regionCases) {
        const reference = getHolidaysForYear(countryCode, 2026, { ...options, language: 'nl' });
        for (const code of languageCodes) {
          const localized = getHolidaysForYear(countryCode, 2026, { ...options, language: code });
          expect(localized.map((holiday) => holiday.date), `${countryCode}/${options.region || 'nationwide'}/${code}`)
            .toEqual(reference.map((holiday) => holiday.date));
        }
      }
    }
  });

  it('supports exactly the implemented languages', () => {
    for (const code of languageCodes) {
      expect(isLanguageSupported(code), code).toBe(true);
    }
    expect(isLanguageSupported('xx')).toBe(false);
    expect(SUPPORTED_LANGUAGES.map((language) => language.code)).toEqual(['nl', 'en', 'fr', 'de', 'es']);
  });

  it('formats dates and currency per locale', () => {
    expect(getLocale('nl')).toBe('nl-NL');
    expect(getLocale('en')).toBe('en-GB');
    expect(getLocale('fr')).toBe('fr-FR');
    expect(getLocale('de')).toBe('de-DE');
    expect(getLocale('es')).toBe('es-ES');
    expect(formatDate('2025-04-27', 'nl')).toContain('april');
    expect(formatDate('2025-04-27', 'en')).toContain('April');
    expect(formatDate('2025-04-27', 'fr')).toContain('avril');
    expect(formatDate('2025-04-27', 'de')).toContain('April');
    expect(formatDate('2025-04-27', 'es')).toContain('abril');
    expect(formatCurrency(25, 'nl', 'EUR')).toContain('€');
  });
});
