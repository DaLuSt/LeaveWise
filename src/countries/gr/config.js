/**
 * Greece country configuration.
 *
 * Greece has 13 official public holidays. Movable holidays follow the
 * ORTHODOX (Julian calendar) Easter: Clean Monday (-48), Good Friday (-2),
 * Easter Sunday, Easter Monday (+1) and Whit Monday (+50). Greece does not
 * move holidays that fall on a weekend. Greece uses the euro (EUR).
 * Reference list: Public holidays in Greece; verify against official Greek
 * sources when implementing changes.
 */

export const GREECE_HOLIDAYS_URL =
  'https://en.wikipedia.org/wiki/Public_holidays_in_Greece';

export const grConfig = {
  countryCode: 'GR',
  nameKey: 'countries.GR',
  defaultLocale: 'el-GR',
  currency: 'EUR',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: GREECE_HOLIDAYS_URL,
};
