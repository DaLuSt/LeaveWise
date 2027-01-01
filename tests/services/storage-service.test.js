import { describe, it, expect, beforeEach } from 'vitest';
import {
  STORAGE_VERSION,
  createDefaultState,
  loadState,
  saveState,
  resetState,
  exportJSON,
  parseImport,
  migrateState,
  validateState,
  validateBooking,
  bookingLeaveValue,
} from '../../src/services/storage-service.js';
import { importJSON, validateBookingInput } from '../../src/services/import-service.js';
import { APPLICATION_CONFIG } from '../../src/app/application-config.js';

function mockStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    dump: () => Object.fromEntries(map),
  };
}

let storage;
beforeEach(() => {
  storage = mockStorage();
});

describe('storage service', () => {
  it('creates defaults: Dutch, Netherlands, current year, Mon-Fri', () => {
    const state = createDefaultState(new Date('2025-06-15T12:00:00Z'));
    expect(state.version).toBe(STORAGE_VERSION);
    expect(state.settings.language).toBe('nl');
    expect(state.settings.country).toBe('NL');
    expect(state.settings.year).toBe(2025);
    expect(state.settings.theme).toBe('seasonal');
    expect(state.settings.workingDays).toEqual([1, 2, 3, 4, 5]);
    expect(state.bookings).toEqual([]);
  });

  it('loads defaults when storage is empty', () => {
    const result = loadState(storage);
    expect(result.recovered).toBe(false);
    expect(result.state.settings.language).toBe('nl');
  });

  it('saves and loads a state roundtrip', () => {
    const state = createDefaultState();
    state.bookings.push({ id: 'b1', startDate: '2025-05-30', endDate: '2025-05-30', type: 'FULL' });
    saveState(state, storage);
    const result = loadState(storage);
    expect(result.recovered).toBe(false);
    expect(result.state.bookings).toHaveLength(1);
    expect(result.state.bookings[0].startDate).toBe('2025-05-30');
  });

  it('recovers gracefully from corrupted JSON and preserves a backup', () => {
    storage.setItem(APPLICATION_CONFIG.storageKey, '{invalid json');
    const result = loadState(storage);
    expect(result.recovered).toBe(true);
    expect(result.error).toBeTruthy();
    expect(result.state.settings.language).toBe('nl');
    // The raw data is preserved, never silently deleted.
    expect(storage.getItem(APPLICATION_CONFIG.corruptedBackupKey)).toBe('{invalid json');
  });

  it('recovers from semantically invalid state', () => {
    const state = createDefaultState();
    state.bookings.push({ id: 'b1', startDate: '2025-06-10', endDate: '2025-06-01', type: 'FULL' });
    storage.setItem(APPLICATION_CONFIG.storageKey, JSON.stringify(state));
    const result = loadState(storage);
    expect(result.recovered).toBe(true);
    expect(storage.getItem(APPLICATION_CONFIG.corruptedBackupKey)).toBeTruthy();
  });

  it('migrates unversioned states to the current version', () => {
    const migrated = migrateState({ settings: { language: 'en' } });
    expect(migrated.version).toBe(STORAGE_VERSION);
    expect(migrated.settings.language).toBe('en');
    expect(migrated.settings.country).toBe('NL');
    expect(migrated.bookings).toEqual([]);
  });

  it('rejects states from a newer version', () => {
    expect(() => migrateState({ version: STORAGE_VERSION + 1 })).toThrow(/newer/);
  });

  it('resets storage', () => {
    saveState(createDefaultState(), storage);
    resetState(storage);
    expect(loadState(storage).recovered).toBe(false);
    expect(storage.getItem(APPLICATION_CONFIG.storageKey)).toBeNull();
  });

  it('exports and imports a valid JSON backup', () => {
    const state = createDefaultState();
    state.customNonWorkingDays.push('2025-12-24');
    const text = exportJSON(state);
    const imported = parseImport(text);
    expect(imported).toEqual(state);
    expect(importJSON(text)).toEqual(state);
  });

  it('rejects invalid imports without throwing away application state', () => {
    expect(() => parseImport('not json')).toThrow(/importInvalid/);
    const state = createDefaultState();
    state.settings.language = 'klingon';
    expect(() => parseImport(JSON.stringify(state))).toThrow(/importInvalid/);
    const badBooking = createDefaultState();
    badBooking.bookings.push({ startDate: '2025-01-05', endDate: '2025-01-01', type: 'FULL' });
    expect(() => parseImport(JSON.stringify(badBooking))).toThrow(/importInvalid/);
  });

  it('validates bookings and booking form input', () => {
    expect(validateBooking({ startDate: '2025-01-01', endDate: '2025-01-02', type: 'FULL' })).toEqual([]);
    expect(validateBooking({ startDate: '2025-01-05', endDate: '2025-01-01', type: 'FULL' })).toContain(
      'endDate before startDate',
    );
    expect(validateBooking({ startDate: '2025-01-01', endDate: '2025-01-02', type: 'NOPE' })).toContain(
      'invalid type: NOPE',
    );
    expect(validateBookingInput({ startDate: '2025-01-05', endDate: '2025-01-01' })).toEqual([
      'validation.endBeforeStart',
    ]);
    expect(validateBookingInput({ startDate: 'foo', endDate: '2025-01-01' })).toEqual(['errors.invalidDate']);
    expect(validateState(createDefaultState())).toEqual([]);
  });
});

describe('hour-based leave and employer days (issue #4)', () => {
  it('includes workHours and employerHolidays in the default state', () => {
    const state = createDefaultState(new Date('2025-06-15T12:00:00Z'));
    expect(state.settings.workHours).toEqual({});
    expect(state.employerHolidays).toEqual([]);
  });

  it('migrates older states with the new defaults', () => {
    const migrated = migrateState({ version: 0, settings: {}, bookings: [] });
    expect(migrated.settings.workHours).toEqual({});
    expect(migrated.employerHolidays).toEqual([]);
  });

  it('validates hour-based bookings', () => {
    expect(validateBooking({ startDate: '2025-01-06', endDate: '2025-01-06', hours: 3 })).toEqual([]);
    expect(validateBooking({ startDate: '2025-01-06', endDate: '2025-01-06', hours: -1 })).toContain('invalid hours: -1');
    expect(validateBooking({ startDate: '2025-01-06', endDate: '2025-01-07', hours: 3 })).toContain(
      'hours booking must be a single day',
    );
  });

  it('validates booking form hour input', () => {
    expect(validateBookingInput({ startDate: '2025-01-06', endDate: '2025-01-06', hours: 3 })).toEqual([]);
    expect(validateBookingInput({ startDate: '2025-01-06', endDate: '2025-01-06', hours: 0 })).toEqual([
      'validation.hoursPositive',
    ]);
    expect(validateBookingInput({ startDate: '2025-01-06', endDate: '2025-01-07', hours: 3 })).toEqual([
      'validation.hoursSingleDay',
    ]);
    expect(validateBookingInput({ startDate: '2025-01-06', endDate: '2025-01-06' })).toEqual([]);
  });

  it('validates employer holiday entries', () => {
    const state = createDefaultState(new Date('2025-06-15T12:00:00Z'));
    state.employerHolidays = [{ date: '2025-03-14', name: 'Bedags' }];
    expect(validateState(state)).toEqual([]);
    state.employerHolidays = [{ date: 'foo', name: '' }];
    expect(validateState(state).some((error) => error.startsWith('employerHolidays'))).toBe(true);
  });

  it('validates work hours settings', () => {
    const state = createDefaultState(new Date('2025-06-15T12:00:00Z'));
    state.settings.workHours = { 5: 4 };
    expect(validateState(state)).toEqual([]);
    state.settings.workHours = { 5: -2 };
    expect(validateState(state).some((error) => error.includes('workHours'))).toBe(true);
  });

  it('computes leave value for hour-based bookings', () => {
    expect(bookingLeaveValue({ startDate: '2025-01-06', endDate: '2025-01-06', hours: 3 })).toBe(0.375);
    expect(bookingLeaveValue({ startDate: '2025-01-10', endDate: '2025-01-10', hours: 2 }, 4)).toBe(0.5);
    expect(bookingLeaveValue({ startDate: '2025-01-06', endDate: '2025-01-06', type: 'FULL' })).toBe(1);
  });
});

describe('planning preference storage', () => {
  it('defaults and validates preferred months and periods', () => {
    const state = createDefaultState();
    expect(state.settings.optimization.preferredPeriods).toEqual([]);
    state.settings.optimization.preferredMonths = [7];
    state.settings.optimization.preferredPeriods = [
      { startDate: '2025-07-01', endDate: '2025-07-31' },
    ];
    expect(validateState(state)).toEqual([]);
    state.settings.optimization.preferredMonths = [13];
    expect(validateState(state)).toContain('invalid preferredMonths');
    state.settings.optimization.preferredMonths = [7];
    state.settings.optimization.preferredPeriods = [
      { startDate: '2025-08-01', endDate: '2025-07-01' },
    ];
    expect(validateState(state)).toContain('invalid preferredPeriods');
  });

  it('adds preference defaults when migrating older optimization settings', () => {
    const migrated = migrateState({
      version: 0,
      settings: { optimization: { priority: 'TOTAL_DAYS' } },
      bookings: [],
    });
    expect(migrated.settings.optimization.preferredMonths).toEqual([]);
    expect(migrated.settings.optimization.preferredPeriods).toEqual([]);
  });
});
