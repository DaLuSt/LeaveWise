export const LUXEMBOURG_HOLIDAYS_URL = 'https://itm.public.lu/en/conditions-travail/conges/jours-feries.html';

export const luConfig = {
  countryCode: 'LU',
  nameKey: 'countries.LU',
  defaultLocale: 'lb-LU',
  currency: 'EUR',
  firstDayOfWeek: 1,
  defaultWorkingDays: [1, 2, 3, 4, 5],
  holidaysSource: LUXEMBOURG_HOLIDAYS_URL,
};
