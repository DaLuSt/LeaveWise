/**
 * Spain country configuration.
 *
 * Spain has permanent national holidays plus regional holidays set per
 * autonomous community. The definitive source for each year's labor calendar
 * is the BOE (Boletín Oficial del Estado); verify against it when
 * implementing changes.
 */

export const ESPANA_FIESTAS_URL = 'https://www.boe.es/';

export const esConfig = {
  countryCode: 'ES',
  nameKey: 'countries.ES',
  defaultLocale: 'es-ES',
  currency: 'EUR',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: ESPANA_FIESTAS_URL,
};
