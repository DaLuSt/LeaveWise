import { describe, it, expect } from 'vitest';
import { getRegionalHolidaysForYear } from '../../src/countries/registry.js';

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

  it('returns empty lists for countries without regional holidays', () => {
    for (const code of ['BE', 'AT', 'BG']) {
      expect(getRegionalHolidaysForYear(code, 2025)).toEqual([]);
    }
  });

  it('throws for unsupported countries', () => {
    expect(() => getRegionalHolidaysForYear('PT', 2025)).toThrow(/Unsupported country/);
  });
});
