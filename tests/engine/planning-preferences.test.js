import { describe, it, expect } from 'vitest';
import {
  candidateMatchesPreferences,
  validatePlanningPreferences,
} from '../../src/engine/planning-preferences.js';

const metrics = { dates: ['2025-06-30', '2025-07-01', '2025-07-02'] };
const candidate = {
  startIndex: 0,
  endIndex: 2,
  startDate: '2025-06-30',
  endDate: '2025-07-02',
};

describe('planning preferences', () => {
  it('accepts every candidate when no preferences are selected', () => {
    expect(candidateMatchesPreferences(candidate, metrics)).toBe(true);
    expect(candidateMatchesPreferences(candidate, metrics, { preferredMonths: [], preferredPeriods: [] })).toBe(true);
  });

  it('matches a candidate that overlaps a preferred month', () => {
    expect(candidateMatchesPreferences(candidate, metrics, { preferredMonths: [7] })).toBe(true);
    expect(candidateMatchesPreferences(candidate, metrics, { preferredMonths: [8] })).toBe(false);
  });

  it('matches a candidate that overlaps a custom period', () => {
    const preferredPeriods = [{ startDate: '2025-07-01', endDate: '2025-07-01' }];
    expect(candidateMatchesPreferences(candidate, metrics, { preferredPeriods })).toBe(true);
    expect(
      candidateMatchesPreferences(candidate, metrics, {
        preferredPeriods: [{ startDate: '2025-08-01', endDate: '2025-08-31' }],
      }),
    ).toBe(false);
  });

  it('combines months and custom periods with OR semantics', () => {
    expect(
      candidateMatchesPreferences(candidate, metrics, {
        preferredMonths: [8],
        preferredPeriods: [{ startDate: '2025-07-01', endDate: '2025-07-01' }],
      }),
    ).toBe(true);
  });

  it('validates months and date ranges', () => {
    expect(
      validatePlanningPreferences({
        preferredMonths: [1, 12],
        preferredPeriods: [{ startDate: '2025-01-01', endDate: '2025-01-31' }],
      }),
    ).toEqual([]);
    expect(validatePlanningPreferences({ preferredMonths: [0, 13] })).toContain('invalid preferredMonths');
    expect(
      validatePlanningPreferences({
        preferredPeriods: [{ startDate: '2025-02-02', endDate: '2025-01-01' }],
      }),
    ).toContain('invalid preferredPeriods');
    expect(
      validatePlanningPreferences({ preferredPeriods: [{ startDate: 'foo', endDate: '2025-01-01' }] }),
    ).toContain('invalid preferredPeriods');
  });
});
