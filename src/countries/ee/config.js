/**
 * Estonia country configuration.
 *
 * Estonia has 12 statutory non-working days: one national day (Independence
 * Day, 24 February) and 11 public holidays (riigipühad) under the Pühade ja
 * tähtpäevade seadus. There is NO Easter Monday or Whit Monday; movable
 * holidays are Good Friday (-2), Easter Sunday and Pentecost Sunday (+49),
 * all following the Western (Gregorian) Easter. Estonia uses the euro (EUR).
 * Official source: Estonian State Chancellery (riigikantselei.ee).
 */

export const ESTONIA_HOLIDAYS_URL =
  'https://riigikantselei.ee/riiklikud-sumbolid-preemiad-ja-tahtpaevad/puhad-ja-tahtpaevad/riigipuhad';

export const eeConfig = {
  countryCode: 'EE',
  nameKey: 'countries.EE',
  defaultLocale: 'et-EE',
  currency: 'EUR',
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: ESTONIA_HOLIDAYS_URL,
};
