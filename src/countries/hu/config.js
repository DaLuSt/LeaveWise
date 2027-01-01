/**
 * Hungary country configuration.
 *
 * Hungary has 13 annual public holidays. Movable holidays follow the Western
 * Easter (Good Friday, Easter Sunday/Monday and Whit Sunday/Monday).
 * Year-specific extra or bridge days declared by government decree (for
 * example 21 August 2026) and the December 24 change are NOT hardcoded; add
 * them as custom holidays. Hungary uses the Hungarian forint (HUF).
 * Reference list: Public holidays in Hungary; verify against the official
 * Hungarian Gazette when implementing changes.
 */

export const HUNGARY_HOLIDAYS_URL =
  'https://en.wikipedia.org/wiki/Public_holidays_in_Hungary';

export const huConfig = {
  countryCode: 'HU',
  nameKey: 'countries.HU',
  defaultLocale: 'hu-HU',
  currency: 'HUF',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: HUNGARY_HOLIDAYS_URL,
};
