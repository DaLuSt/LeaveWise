/**
 * Czechia country configuration.
 *
 * Czechia distinguishes státní svátky (state holidays) and ostatní svátky
 * (other holidays) under law 245/2000 Sb.; both are non-working days.
 * Významné dny (significant days) are NOT non-working days and are not
 * listed. Czechia uses the Czech koruna (CZK) and the Western Easter.
 * Reference: law 245/2000 Sb. overview; verify against the official law
 * when implementing changes.
 */

export const CZECHIA_HOLIDAYS_URL =
  'https://cs.wikipedia.org/wiki/St%C3%A1tn%C3%AD_sv%C3%A1tky_%C4%8Ceska';

export const czConfig = {
  countryCode: 'CZ',
  nameKey: 'countries.CZ',
  defaultLocale: 'cs-CZ',
  currency: 'CZK',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: CZECHIA_HOLIDAYS_URL,
};
