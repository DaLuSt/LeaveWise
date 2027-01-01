import { describe, it, expect } from 'vitest';
import { Translator } from '../../src/i18n/translator.js';
import { renderCountrySelect, inputs } from '../../src/components/country-select.js';
import nl from '../../src/i18n/translations/nl.json';
import en from '../../src/i18n/translations/en.json';

function createContext() {
  const translator = new Translator({ nl, en });
  return { t: (key) => translator.t(key) };
}

describe('country select search', () => {
  it('renders a labelled search field and the complete country list', () => {
    const html = renderCountrySelect(createContext(), 'dashboard-country', 'NL');

    expect(html).toContain('data-input="country-search"');
    expect(html).toContain('data-country-search="dashboard-country"');
    expect(html).toContain('aria-controls="dashboard-country"');
    expect(html).toContain('data-change="settings-country"');
    expect(html).toContain('data-search="nederland nl"');
    expect(html).toMatch(/value="NL"[^>]*selected/);
    expect(html).toContain('id="dashboard-country-search-empty"');
  });

  it('filters options by name or country code without changing the selection', () => {
    const options = [
      { dataset: { search: 'nederland nl' }, hidden: false },
      { dataset: { search: 'duitsland de' }, hidden: false },
      { dataset: { search: 'frankrijk fr' }, hidden: false },
    ];
    const select = { value: 'NL', querySelectorAll: () => options };
    const empty = { hidden: true };
    const originalDocument = globalThis.document;
    globalThis.document = {
      getElementById(id) {
        if (id === 'dashboard-country') return select;
        if (id === 'dashboard-country-search-empty') return empty;
        return null;
      },
    };

    try {
      const search = inputs['country-search'];
      search({}, { countrySearch: 'dashboard-country' }, null, { value: 'DUITS' });
      expect(options.map((option) => option.hidden)).toEqual([true, false, true]);
      expect(select.value).toBe('NL');
      expect(empty.hidden).toBe(true);

      search({}, { countrySearch: 'dashboard-country' }, null, { value: 'fr' });
      expect(options.map((option) => option.hidden)).toEqual([true, true, false]);

      search({}, { countrySearch: 'dashboard-country' }, null, { value: 'onbekend' });
      expect(options.every((option) => option.hidden)).toBe(true);
      expect(empty.hidden).toBe(false);

      search({}, { countrySearch: 'dashboard-country' }, null, { value: '' });
      expect(options.every((option) => !option.hidden)).toBe(true);
      expect(empty.hidden).toBe(true);
    } finally {
      if (originalDocument === undefined) delete globalThis.document;
      else globalThis.document = originalDocument;
    }
  });
});
