/**
 * Internationalization entry point.
 *
 * Translations are loaded from JSON files at application startup. All core
 * calculations work offline after the application has loaded; translations
 * are part of the initial load.
 */

import { Translator } from './translator.js';
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE, FALLBACK_LANGUAGE } from './locale-config.js';

let translatorInstance = null;

/**
 * @param {string|URL} baseUrl base URL of the i18n module
 * @returns {Promise<Object<string, Object>>} translations keyed by language
 */
export async function loadTranslations(baseUrl) {
  const load = async (language) => {
    const url = new URL(`./translations/${language}.json`, baseUrl);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Could not load translations for "${language}"`);
    }
    return response.json();
  };
  const entries = await Promise.all(
    SUPPORTED_LANGUAGES.map(async (language) => [language.code, await load(language.code)]),
  );
  return Object.fromEntries(entries);
}

/**
 * Initialize the shared translator.
 * @param {string} [language]
 * @param {string|URL} [baseUrl] defaults to this module's URL
 * @returns {Promise<Translator>}
 */
export async function initializeI18n(language = DEFAULT_LANGUAGE, baseUrl = import.meta.url) {
  const translations = await loadTranslations(baseUrl);
  translatorInstance = new Translator(translations, {
    currentLanguage: language,
    fallbackLanguage: FALLBACK_LANGUAGE,
  });
  return translatorInstance;
}

/** @returns {Translator} the shared translator */
export function getTranslator() {
  if (!translatorInstance) {
    throw new Error('i18n has not been initialized yet');
  }
  return translatorInstance;
}

/** Factory for tests and non-browser usage. */
export function createTranslator(translations, options) {
  return new Translator(translations, options);
}

export { Translator };
export * from './locale-config.js';
