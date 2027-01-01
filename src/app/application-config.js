/**
 * Central application configuration.
 * Single source of truth for defaults used by storage and initialization.
 */

export const APPLICATION_CONFIG = Object.freeze({
  defaultCountryCode: 'NL',
  defaultLanguage: 'nl',
  defaultTheme: 'seasonal',
  // Planning assumption: statutory minimum for a full-time 5-day week (4x
  // weekly working days = 20 days). Users should enter their own allowance.
  defaultAnnualLeaveAllowance: 20,
  defaultWorkingDays: Object.freeze([1, 2, 3, 4, 5]),
  storageKey: 'holiday-optimizer:data',
  corruptedBackupKey: 'holiday-optimizer:corrupted-backup',
  storageVersion: 1,
  // External sponsorship pages for the project maintainer.
  sponsorUrl: 'https://github.com/sponsors/DaLuSt',
  coffeeUrl: 'https://buymeacoffee.com/dalust',
});

export const THEMES = Object.freeze(['light', 'dark', 'system']);
