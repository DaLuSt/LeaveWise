import { describe, it, expect } from 'vitest';
import {
  getEasterSunday,
  getGoodFriday,
  getEasterMonday,
  getAscensionDay,
  getWhitSunday,
  getWhitMonday,
  getCarnivalTuesday,
  getOrthodoxEasterSunday,
  getOrthodoxGoodFriday,
  getOrthodoxEasterMonday,
} from '../../src/engine/easter-calculator.js';

describe('easter-calculator', () => {
  it.each([
    [2024, '2024-03-31'],
    [2025, '2025-04-20'],
    [2026, '2026-04-05'],
    [2027, '2027-03-28'],
    [2030, '2030-04-21'],
    [2038, '2038-04-25'],
  ])('computes Easter Sunday %i as %s', (year, expected) => {
    expect(getEasterSunday(year)).toBe(expected);
  });

  it('rejects years before the Gregorian calendar', () => {
    expect(() => getEasterSunday(1500)).toThrow();
    expect(() => getEasterSunday(2025.5)).toThrow();
  });

  it('derives all movable Dutch holidays from Easter 2025', () => {
    expect(getGoodFriday(2025)).toBe('2025-04-18');
    expect(getEasterMonday(2025)).toBe('2025-04-21');
    expect(getAscensionDay(2025)).toBe('2025-05-29');
    expect(getWhitSunday(2025)).toBe('2025-06-08');
    expect(getWhitMonday(2025)).toBe('2025-06-09');
    expect(getCarnivalTuesday(2025)).toBe('2025-03-04');
  });

  it('derives movable holidays for another year', () => {
    expect(getGoodFriday(2024)).toBe('2024-03-29');
    expect(getEasterMonday(2024)).toBe('2024-04-01');
    expect(getAscensionDay(2024)).toBe('2024-05-09');
    expect(getWhitMonday(2024)).toBe('2024-05-20');
  });
});

describe('orthodox Easter (Julian computus, Bulgaria)', () => {
  it('computes orthodox Easter Sunday for 2024-2026', () => {
    expect(getOrthodoxEasterSunday(2024)).toBe('2024-05-05');
    expect(getOrthodoxEasterSunday(2025)).toBe('2025-04-20');
    expect(getOrthodoxEasterSunday(2026)).toBe('2026-04-12');
  });

  it('differs from the western Easter in 2024 and 2026', () => {
    expect(getOrthodoxEasterSunday(2024)).not.toBe(getEasterSunday(2024));
    expect(getOrthodoxEasterSunday(2026)).not.toBe(getEasterSunday(2026));
    // In 2025 both calendars coincide.
    expect(getOrthodoxEasterSunday(2025)).toBe(getEasterSunday(2025));
  });

  it('derives orthodox good friday and easter monday', () => {
    expect(getOrthodoxGoodFriday(2024)).toBe('2024-05-03');
    expect(getOrthodoxEasterMonday(2024)).toBe('2024-05-06');
    expect(getOrthodoxGoodFriday(2026)).toBe('2026-04-10');
    expect(getOrthodoxEasterMonday(2026)).toBe('2026-04-13');
  });
});
