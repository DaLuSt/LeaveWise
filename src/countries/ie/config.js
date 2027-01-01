/**
 * Ireland country configuration.
 *
 * Ireland has 10 public holidays under the Organisation of Working Time Act
 * 1997. St Brigid's Day was added in 2023: it falls on the first Monday in
 * February, except when 1 February itself is a Friday. The June, August and
 * October bank holidays fall on the first Monday of June/August and the last
 * Monday of October. Good Friday is NOT a public holiday. Ireland uses the
 * euro (EUR).
 * Official guide: Citizens Information (public holidays); verify against
 * gov.ie when implementing changes.
 */

export const IRELAND_HOLIDAYS_URL =
  'https://www.citizensinformation.ie/en/employment/employment-rights-and-conditions/leave-and-holidays/public-holidays/';

export const ieConfig = {
  countryCode: 'IE',
  nameKey: 'countries.IE',
  defaultLocale: 'en-IE',
  currency: 'EUR',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: IRELAND_HOLIDAYS_URL,
};
