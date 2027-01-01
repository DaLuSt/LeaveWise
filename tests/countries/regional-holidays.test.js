import { describe, it, expect } from 'vitest';
import { getRegionalHolidaysForYear } from '../../src/countries/registry.js';
import { resolveHolidaysForYear } from '../../src/engine/holiday-engine.js';

describe('regional holiday listings', () => {
  it('lists every statutory community day for Spain', () => {
    const holidays = getRegionalHolidaysForYear('ES', 2025);
    // 18 days: Catalonia has two (Diada and Sant Esteve).
    expect(holidays).toHaveLength(18);
    expect(holidays.map((holiday) => holiday.id)).toContain('es-madrid');
    expect(holidays.find((holiday) => holiday.id === 'es-madrid').regions).toEqual(['MD']);
  });

  it('lists German state holidays, with the Berlin one-off only in its years', () => {
    expect(getRegionalHolidaysForYear('DE', 2025)).toHaveLength(7);
    expect(getRegionalHolidaysForYear('DE', 2025).map((holiday) => holiday.id)).toContain('de-bevrijdingsdag-berlin');
    expect(getRegionalHolidaysForYear('DE', 2026).map((holiday) => holiday.id)).not.toContain('de-bevrijdingsdag-berlin');
  });

  it('lists the French Alsace-Moselle days', () => {
    expect(getRegionalHolidaysForYear('FR', 2025).map((holiday) => holiday.id)).toEqual([
      'fr-goede-vrijdag',
      'fr-saint-etienne',
    ]);
  });

  it('lists UK nation days with a distinct Scotland summer id', () => {
    const ids = getRegionalHolidaysForYear('GB', 2025).map((holiday) => holiday.id);
    expect(ids).toEqual(
      expect.arrayContaining([
        'gb-paasmaandag',
        'gb-zomer',
        'gb-zomer-sct',
        'gb-2-januari',
        'gb-sint-andreas',
        'gb-sint-patrick',
        'gb-boyne',
      ]),
    );
  });

  it('lists the Dutch carnival once despite two provinces', () => {
    const holidays = getRegionalHolidaysForYear('NL', 2025);
    expect(holidays.filter((holiday) => holiday.id === 'nl-carnavalsdinsdag')).toHaveLength(1);
  });

  it('lists the Austrian state holidays as optional (non-statutory) days', () => {
    const holidays = getRegionalHolidaysForYear('AT', 2026);
    expect(holidays).toHaveLength(6);
    expect(holidays.map((holiday) => holiday.id)).toEqual(
      expect.arrayContaining([
        'at-josefitag',
        'at-florianitag',
        'at-rupertstag',
        'at-volksabstimmung',
        'at-martinstag',
        'at-leopoldstag',
      ]),
    );
    for (const holiday of holidays) {
      expect(holiday.official).toBe(false);
      expect(holiday.defaultNonWorking).toBe(false);
    }
    expect(holidays.find((holiday) => holiday.id === 'at-josefitag').regions).toEqual(['KA', 'STY', 'TI', 'VO']);
  });

  it('lists the Belgian community celebration days', () => {
    const holidays = getRegionalHolidaysForYear('BE', 2026);
    expect(holidays.map((holiday) => holiday.id)).toEqual([
      'be-irisfeest',
      'be-vlaamse-gemeenschap',
      'be-franse-gemeenschap',
      'be-duitstalige-gemeenschap',
    ]);
    expect(holidays.find((holiday) => holiday.id === 'be-irisfeest').date).toBe('2026-05-08');
    for (const holiday of holidays) {
      expect(holiday.defaultNonWorking).toBe(false);
    }
  });

  it('resolves individually enabled AT/BE regional days without making them non-working', () => {
    const at = resolveHolidaysForYear('AT', 2026, { regionalHolidays: { 'at-josefitag': true } });
    const josefitag = at.find((holiday) => holiday.id === 'at-josefitag');
    expect(josefitag).toBeDefined();
    expect(josefitag.isNonWorking).toBe(false);
    const without = resolveHolidaysForYear('AT', 2026, {});
    expect(without.some((holiday) => holiday.id === 'at-josefitag')).toBe(false);

    const be = resolveHolidaysForYear('BE', 2026, { regionalHolidays: { 'be-irisfeest': true } });
    expect(be.find((holiday) => holiday.id === 'be-irisfeest').date).toBe('2026-05-08');
  });

  it('returns an empty list for Bulgaria, which has no official regional days off', () => {
    expect(getRegionalHolidaysForYear('BG', 2025)).toEqual([]);
  });

  it('throws for unsupported countries', () => {
    expect(() => getRegionalHolidaysForYear('XX', 2025)).toThrow(/Unsupported country/);
  });
});
