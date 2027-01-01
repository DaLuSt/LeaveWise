/**
 * Finland country configuration.
 *
 * Finland has 13 official public holidays. Midsummer Day is the Saturday
 * between 20 and 26 June and All Saints' Day is the Saturday between
 * 31 October and 6 November. Midsummer Eve and Christmas Eve are de facto
 * days off for many people but are NOT official holidays and are not listed.
 * Movable Christian holidays follow the Western Easter. Finland uses the
 * euro (EUR).
 * Reference list: Public holidays in Finland; verify against finlex.fi when
 * implementing changes.
 */

export const FINLAND_HOLIDAYS_URL =
  'https://en.wikipedia.org/wiki/Public_holidays_in_Finland';

export const fiConfig = {
  countryCode: 'FI',
  nameKey: 'countries.FI',
  defaultLocale: 'fi-FI',
  currency: 'EUR',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: FINLAND_HOLIDAYS_URL,
};
