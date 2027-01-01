import { describe, it, expect } from 'vitest';
import { createDefaultState } from '../../src/services/storage-service.js';
import {
  buildSharePlan,
  exportSharePlan,
  parseSharePlan,
  mergeSharePlan,
  PLAN_SHARE_TYPE,
  PLAN_SHARE_VERSION,
} from '../../src/services/plan-share-service.js';

function stateWith(bookings = []) {
  const state = createDefaultState(new Date('2025-06-15T12:00:00Z'));
  state.settings.country = 'NL';
  state.bookings = bookings;
  return state;
}

describe('plan share service', () => {
  it('exports and parses a valid share plan', () => {
    const state = stateWith([
      { id: 'b1', startDate: '2025-07-07', endDate: '2025-07-11', type: 'FULL', note: 'Zomervakantie' },
    ]);
    expect(buildSharePlan(state).bookings[0].note).toBe('Zomervakantie');
    const plan = parseSharePlan(exportSharePlan(state));
    expect(plan.type).toBe(PLAN_SHARE_TYPE);
    expect(plan.version).toBe(PLAN_SHARE_VERSION);
    expect(plan.country).toBe('NL');
    expect(plan.bookings).toHaveLength(1);
    expect(plan.bookings[0].startDate).toBe('2025-07-07');
    // Internal ids are not shared; imports get fresh ids.
    expect(plan.bookings[0].id).toBeUndefined();
  });

  it('rejects invalid JSON and invalid plan contents', () => {
    expect(() => parseSharePlan('not json')).toThrow(/importInvalid/);
    expect(() =>
      parseSharePlan(JSON.stringify({ type: 'other', version: 1, country: 'NL', bookings: [] })),
    ).toThrow(/importInvalid/);
    expect(() =>
      parseSharePlan(JSON.stringify({ type: PLAN_SHARE_TYPE, version: 99, country: 'NL', bookings: [] })),
    ).toThrow(/importInvalid/);
    expect(() =>
      parseSharePlan(JSON.stringify({ type: PLAN_SHARE_TYPE, version: 1, country: 'PT', bookings: [] })),
    ).toThrow(/importInvalid/);
    expect(() =>
      parseSharePlan(
        JSON.stringify({
          type: PLAN_SHARE_TYPE,
          version: 1,
          country: 'NL',
          bookings: [{ startDate: '2025-13-01', endDate: '2025-07-11', type: 'FULL' }],
        }),
      ),
    ).toThrow(/importInvalid/);
  });

  it('merges without overwriting existing bookings and skips overlaps', () => {
    const existing = { id: 'b1', startDate: '2025-07-07', endDate: '2025-07-11', type: 'FULL' };
    const state = stateWith([existing]);
    const plan = parseSharePlan(
      exportSharePlan(
        stateWith([
          existing,
          { id: 'b2', startDate: '2025-12-24', endDate: '2025-12-24', type: 'FULL' },
          { id: 'b3', startDate: '2025-12-24', endDate: '2025-12-24', type: 'FULL' },
        ]),
      ),
    );
    const result = mergeSharePlan(state, plan);
    expect(result.added).toHaveLength(1);
    expect(result.skipped).toBe(2);
    expect(result.state.bookings).toHaveLength(2);
    expect(result.state.bookings[0]).toEqual(existing);
    expect(result.state.settings).toBe(state.settings);
    // The original state object is never mutated.
    expect(state.bookings).toHaveLength(1);
  });
});
