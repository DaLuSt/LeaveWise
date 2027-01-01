/**
 * Cyprus country configuration.
 *
 * Cyprus follows the Greek Orthodox calendar: movable holidays are based on
 * the ORTHODOX (Julian calendar) Easter, not the Western Easter. Cyprus uses
 * the euro (EUR).
 * Reference list: Public holidays in Cyprus (Wikipedia), cross-checked with
 * the Central Bank of Cyprus holiday calendar; verify against official
 * sources when implementing changes.
 */

export const CYPRUS_HOLIDAYS_URL =
  'https://en.wikipedia.org/wiki/Public_holidays_in_Cyprus';

export const cyConfig = {
  countryCode: 'CY',
  nameKey: 'countries.CY',
  defaultLocale: 'el-CY',
  currency: 'EUR',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: CYPRUS_HOLIDAYS_URL,
};
