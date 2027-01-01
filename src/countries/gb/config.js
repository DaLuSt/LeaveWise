/**
 * United Kingdom country configuration.
 *
 * Bank holidays are regulated per nation (England, Wales, Scotland and
 * Northern Ireland), not for the UK as a whole. Definitive source is the
 * official GOV.UK bank holidays dataset; verify against it when
 * implementing changes.
 */

export const GB_BANK_HOLIDAYS_URL = 'https://www.gov.uk/bank-holidays';

export const gbConfig = {
  countryCode: 'GB',
  nameKey: 'countries.GB',
  defaultLocale: 'en-GB',
  currency: 'GBP',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: GB_BANK_HOLIDAYS_URL,
};
