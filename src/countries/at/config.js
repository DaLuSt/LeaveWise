/**
 * Austria country configuration.
 *
 * Austria has 13 nationwide public holidays (gesetzliche Feiertage) set by
 * the Arbeitsruhegesetz; the Bundesländer add no further general public
 * holidays. Definitive source is the RIS (Rechtsinformationssystem des
 * Bundes); verify against it when implementing changes.
 */

export const AUSTRIA_HOLIDAYS_URL = 'https://www.ris.bka.gv.at/';

export const atConfig = {
  countryCode: 'AT',
  nameKey: 'countries.AT',
  defaultLocale: 'de-AT',
  currency: 'EUR',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: AUSTRIA_HOLIDAYS_URL,
};
