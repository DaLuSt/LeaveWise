/**
 * Translation manager.
 *
 * - Nested lookup by dot-separated key ('dashboard.title').
 * - Fallback chain: current language -> fallback language -> the key itself,
 *   so missing translations never produce `undefined` in the interface.
 * - Simple {param} interpolation.
 */

/**
 * @param {Object} obj nested translation object
 * @param {string} key dot-separated key
 * @returns {*} value or undefined
 */
export function lookup(obj, key) {
  if (!obj || typeof key !== 'string') return undefined;
  const parts = key.split('.');
  let current = obj;
  for (const part of parts) {
    if (current === null || typeof current !== 'object') return undefined;
    current = current[part];
  }
  return current;
}

/**
 * Flat list of all leaf keys of a translation object (for completeness tests).
 * @param {Object} obj
 * @param {string} [prefix]
 * @returns {string[]}
 */
export function flattenTranslationKeys(obj, prefix = '') {
  const keys = [];
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object') {
      keys.push(...flattenTranslationKeys(value, path));
    } else {
      keys.push(path);
    }
  }
  return keys;
}

/** @param {string} text @param {Object<string,string|number>} params */
export function interpolate(text, params = {}) {
  return text.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
  );
}

export class Translator {
  /**
   * @param {Object<string, Object>} translations map of language code -> translations
   * @param {Object} [options]
   * @param {string} [options.currentLanguage]
   * @param {string} [options.fallbackLanguage]
   */
  constructor(translations, { currentLanguage = 'nl', fallbackLanguage = 'en' } = {}) {
    if (!translations || !translations[currentLanguage]) {
      throw new Error(`Translations for language "${currentLanguage}" are missing`);
    }
    this.translations = translations;
    this.currentLanguage = currentLanguage;
    this.fallbackLanguage = fallbackLanguage;
  }

  /** @param {string} language */
  setLanguage(language) {
    if (!this.translations[language]) {
      throw new Error(`Unsupported language: ${language}`);
    }
    this.currentLanguage = language;
  }

  /** @returns {string} */
  getLanguage() {
    return this.currentLanguage;
  }

  /**
   * @param {string} key
   * @param {string} [language]
   * @returns {boolean} whether the key exists in the given language
   */
  exists(key, language = this.currentLanguage) {
    return lookup(this.translations[language], key) !== undefined;
  }

  /**
   * Translate a key with optional interpolation parameters.
   * Never returns undefined: falls back to the fallback language and finally
   * to the key itself.
   * @param {string} key
   * @param {Object<string, string|number>} [params]
   * @returns {string}
   */
  t(key, params = {}) {
    let value = lookup(this.translations[this.currentLanguage], key);
    if (value === undefined && this.fallbackLanguage !== this.currentLanguage) {
      value = lookup(this.translations[this.fallbackLanguage], key);
    }
    if (value === undefined || value === null) {
      value = key;
    }
    if (typeof value !== 'string') {
      value = String(value);
    }
    return interpolate(value, params);
  }
}
