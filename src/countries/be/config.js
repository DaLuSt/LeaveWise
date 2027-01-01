/**
 * Belgium country configuration.
 * Reference for official public holidays:
 * https://www.belgium.be/nl/over_belgie/land/belgie_in_een_notendop/feestdagen
 */

export const BELGIUM_FEESTDAGEN_URL =
  'https://www.belgium.be/nl/over_belgie/land/belgie_in_een_notendop/feestdagen';

export const beConfig = {
  countryCode: 'BE',
  nameKey: 'countries.BE',
  defaultLocale: 'nl-BE',
  currency: 'EUR',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: BELGIUM_FEESTDAGEN_URL,
};
