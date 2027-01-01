/**
 * Bulgaria country configuration.
 *
 * Bulgaria has 12 nationwide public holidays; movable holidays follow the
 * ORTHODOX (Julian calendar) Easter, not the Western Easter. Bulgaria
 * adopted the euro on 1 January 2026 (before that the lev, BGN).
 * Definitive source is the Council of Ministers of Bulgaria; verify against
 * it when implementing changes.
 */

export const BULGARIA_HOLIDAYS_URL =
  'https://www.gov.bg/en/About-Bulgaria/BULGARIAN-PUBLIC-HOLIDAYS';

export const bgConfig = {
  countryCode: 'BG',
  nameKey: 'countries.BG',
  defaultLocale: 'bg-BG',
  currency: 'EUR', // euro since 1 January 2026 (before: Bulgarian lev, BGN)
  firstDayOfWeek: 1, // Monday
  defaultWorkingDays: [1, 2, 3, 4, 5], // Monday - Friday
  holidaysSource: BULGARIA_HOLIDAYS_URL,
};
