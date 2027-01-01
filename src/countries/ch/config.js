export const SWISS_HOLIDAYS_URL = 'https://www.bj.admin.ch/dam/de/sd-web/MW4dthCLc4Nv/kant-feiertage.pdf';
export const SWISS_LABOUR_HOLIDAYS_URL = 'https://www.seco.admin.ch/de/arbeits-und-ruhezeiten';

export const chConfig = {
  countryCode: 'CH',
  nameKey: 'countries.CH',
  defaultLocale: 'de-CH',
  currency: 'CHF',
  firstDayOfWeek: 1,
  defaultWorkingDays: [1, 2, 3, 4, 5],
  holidaysSource: SWISS_HOLIDAYS_URL,
};
