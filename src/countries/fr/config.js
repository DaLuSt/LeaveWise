/**
 * France country configuration.
 * Reference for official public holidays:
 * https://www.service-public.gouv.fr/particuliers/vosdroits/F2405
 * Machine-readable dataset: https://www.data.gouv.fr/datasets/jours-feries-en-france
 */

export const FRANKRIJK_FEESTDAGEN_URL =
  'https://www.service-public.gouv.fr/particuliers/vosdroits/F2405';

export const frConfig = {
  countryCode: 'FR',
  nameKey: 'countries.FR',
  defaultLocale: 'fr-FR',
  currency: 'EUR',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: FRANKRIJK_FEESTDAGEN_URL,
};
