/**
 * Denmark country configuration.
 *
 * Denmark has 10 statutory public holidays (helligdage). Store Bededag was
 * abolished as a public holiday with effect from 1 January 2024 and is not
 * listed; 1 May and Constitution Day (5 June) are flag days, not helligdage.
 * Movable holidays follow the Western Easter. Denmark uses the Danish krone
 * (DKK).
 * Reference list: danmarkshelligdage.dk; verify against retsinformation.dk
 * when implementing changes.
 */

export const DENMARK_HOLIDAYS_URL = 'https://danmarkshelligdage.dk/en/';

export const dkConfig = {
  countryCode: 'DK',
  nameKey: 'countries.DK',
  defaultLocale: 'da-DK',
  currency: 'DKK',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: DENMARK_HOLIDAYS_URL,
};
