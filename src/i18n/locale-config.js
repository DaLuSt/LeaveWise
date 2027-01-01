/**
 * Locale and language configuration.
 *
 * Interface language and country are independent settings: the locale (date,
 * number and currency formatting) follows the interface language, while
 * holiday rules follow the selected country.
 */

import { parseISODate } from '../engine/date-utils.js';

export const SUPPORTED_LANGUAGES = Object.freeze([
  { code: 'nl', label: 'Nederlands', locale: 'nl-NL' },
  { code: 'en', label: 'English', locale: 'en-GB' },
  { code: 'fr', label: 'Français', locale: 'fr-FR' },
  { code: 'de', label: 'Deutsch', locale: 'de-DE' },
  { code: 'es', label: 'Español', locale: 'es-ES' },
]);

export const DEFAULT_LANGUAGE = 'nl';
export const FALLBACK_LANGUAGE = 'en';

/** @param {string} code @returns {boolean} */
export function isLanguageSupported(code) {
  return SUPPORTED_LANGUAGES.some((language) => language.code === code);
}

/**
 * Resolve the Intl locale for an interface language. The country only acts as
 * a fallback when the language is unknown.
 * @param {string} languageCode
 * @param {Object} [countryConfig]
 * @returns {string} BCP 47 locale
 */
export function getLocale(languageCode, countryConfig) {
  const language = SUPPORTED_LANGUAGES.find((entry) => entry.code === languageCode);
  if (language) return language.locale;
  return countryConfig?.defaultLocale || 'en-GB';
}

/**
 * @param {string} iso ISO date
 * @param {string} languageCode interface language
 * @param {Object} [options] Intl.DateTimeFormat options
 * @returns {string} localized date
 */
export function formatDate(iso, languageCode, options = {}) {
  const locale = getLocale(languageCode);
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options,
  }).format(parseISODate(iso));
}

/** Short localized date, e.g. '27 apr'. */
export function formatShortDate(iso, languageCode) {
  return formatDate(iso, languageCode, { month: 'short', year: undefined });
}

/** @param {number} value @param {string} languageCode @param {Object} [options] */
export function formatNumber(value, languageCode, options = {}) {
  return new Intl.NumberFormat(getLocale(languageCode), options).format(value);
}

/** @param {number} value @param {string} languageCode @param {string} currencyCode ISO 4217 */
export function formatCurrency(value, languageCode, currencyCode = 'EUR') {
  return new Intl.NumberFormat(getLocale(languageCode), {
    style: 'currency',
    currency: currencyCode,
  }).format(value);
}

/** @param {number} year @param {number} month 1-12 @param {string} languageCode */
export function getMonthName(year, month, languageCode, style = 'long') {
  return new Intl.DateTimeFormat(getLocale(languageCode), { month: style })
    .format(new Date(Date.UTC(year, month - 1, 1)));
}

/**
 * Localized weekday names ordered from the configured first day of week.
 * @param {string} languageCode
 * @param {number} firstDayOfWeek ISO weekday (1 = Monday)
 * @param {string} style 'short' | 'long' | 'narrow'
 * @returns {string[]} 7 names, starting at firstDayOfWeek
 */
export function getWeekdayNames(languageCode, firstDayOfWeek = 1, style = 'short') {
  const locale = getLocale(languageCode);
  // 2024-01-01 was a Monday.
  const monday = new Date(Date.UTC(2024, 0, 1));
  const formatter = new Intl.DateTimeFormat(locale, { weekday: style });
  const names = [];
  for (let i = 0; i < 7; i += 1) {
    const date = new Date(monday);
    date.setUTCDate(monday.getUTCDate() + i);
    names.push(formatter.format(date));
  }
  const offset = (firstDayOfWeek - 1 + 7) % 7;
  return [...names.slice(offset), ...names.slice(0, offset)];
}
