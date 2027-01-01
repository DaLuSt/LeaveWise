/**
 * Germany country configuration.
 *
 * Holiday rules are set per Bundesland (state); definitive sources are the
 * laws of the individual states. This module follows the overview in
 * https://de.wikipedia.org/wiki/Feiertag_(Deutschland) and
 * https://www.feiertage-deutschland.de/ — verify against state laws when
 * implementing changes.
 */

export const DEUTSCHLAND_FEESTDAGEN_URL =
  'https://de.wikipedia.org/wiki/Feiertag_(Deutschland)';

export const deConfig = {
  countryCode: 'DE',
  nameKey: 'countries.DE',
  defaultLocale: 'de-DE',
  currency: 'EUR',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: DEUTSCHLAND_FEESTDAGEN_URL,
};
