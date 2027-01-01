import { describe, it, expect } from 'vitest';
import { Translator, lookup, flattenTranslationKeys, interpolate } from '../../src/i18n/translator.js';
import { formatDate, formatCurrency, getLocale, isLanguageSupported, SUPPORTED_LANGUAGES } from '../../src/i18n/locale-config.js';
import { getHolidaysForYear } from '../../src/countries/registry.js';
import nl from '../../src/i18n/translations/nl.json';
import en from '../../src/i18n/translations/en.json';

const translations = { nl, en };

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
    expect(() => translator.setLanguage('de')).toThrow(/Unsupported language/);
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
    const enKeys = flattenTranslationKeys(en).sort();
    expect(nlKeys).toEqual(enKeys);
    expect(nlKeys.length).toBeGreaterThan(100);
  });
});

describe('language and country independence', () => {
  it('language switching never changes holiday calculations', () => {
    const dutch = getHolidaysForYear('NL', 2025, { language: 'nl' });
    const english = getHolidaysForYear('NL', 2025, { language: 'en' });
    expect(english.map((holiday) => holiday.date)).toEqual(dutch.map((holiday) => holiday.date));
  });

  it('supports only implemented languages', () => {
    expect(isLanguageSupported('nl')).toBe(true);
    expect(isLanguageSupported('en')).toBe(true);
    expect(isLanguageSupported('de')).toBe(false);
    expect(SUPPORTED_LANGUAGES.map((language) => language.code)).toEqual(['nl', 'en']);
  });

  it('formats dates and currency per locale', () => {
    expect(getLocale('nl')).toBe('nl-NL');
    expect(getLocale('en')).toBe('en-GB');
    expect(formatDate('2025-04-27', 'nl')).toContain('april');
    expect(formatDate('2025-04-27', 'en')).toContain('April');
    expect(formatCurrency(25, 'nl', 'EUR')).toContain('€');
  });
});
