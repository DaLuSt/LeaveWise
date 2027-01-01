/**
 * Croatia country configuration.
 *
 * Croatia has 14 nationwide public/non-working days according to the
 * Zakon o blagdanima, spomendanima i neradnim danima (NN 110/2019,
 * amended by NN 72/2025). Movable holidays follow the Western Easter.
 * Croatia uses the euro (EUR) since 1 January 2023.
 * Definitive source is the official gazette Narodne novine; verify against
 * it when implementing changes.
 */

export const CROATIA_HOLIDAYS_URL =
  'https://narodne-novine.nn.hr/clanci/sluzbeni/2019_11_110_2212.html';

export const hrConfig = {
  countryCode: 'HR',
  nameKey: 'countries.HR',
  defaultLocale: 'hr-HR',
  currency: 'EUR', // euro since 1 January 2023
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: CROATIA_HOLIDAYS_URL,
};
