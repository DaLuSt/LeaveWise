/**
 * Netherlands country configuration.
 * Reference for official public holidays:
 * https://www.rijksoverheid.nl/themas/werk/werkloos-worden/vraag-en-antwoord/arbeidsovereenkomst-en-cao/officiele-feestdagen
 */

export const RIJKSOVERHEID_FEESTDAGEN_URL =
  'https://www.rijksoverheid.nl/themas/werk/werkloos-worden/vraag-en-antwoord/arbeidsovereenkomst-en-cao/officiele-feestdagen';

export const nlConfig = {
  countryCode: 'NL',
  nameKey: 'countries.NL',
  defaultLocale: 'nl-NL',
  currency: 'EUR',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: RIJKSOVERHEID_FEESTDAGEN_URL,
};
