import { listSupportedCountries } from '../countries/registry.js';
import { esc } from './dom.js';

export function renderCountrySelect(ctx, id, selectedCountry) {
  const countries = listSupportedCountries().map((country) => ({
    ...country,
    label: ctx.t(country.nameKey),
  }));

  return `<div class="country-select-field">
    <label for="${id}">${esc(ctx.t('settings.country'))}</label>
    <input type="search" class="country-search" data-input="country-search"
      data-country-search="${id}" placeholder="${esc(ctx.t('settings.searchCountries'))}"
      aria-label="${esc(ctx.t('settings.searchCountries'))}" aria-controls="${id}" />
    <select id="${id}" data-change="settings-country" data-country-select="${id}">
      ${countries
        .map((country) => {
          const search = `${country.label} ${country.countryCode}`.toLowerCase();
          return `<option value="${country.countryCode}" data-country-option data-search="${esc(search)}" ${selectedCountry === country.countryCode ? 'selected' : ''}>${esc(country.label)}</option>`;
        })
        .join('')}
    </select>
    <p class="muted small" id="${id}-search-empty" aria-live="polite" hidden>${esc(ctx.t('settings.noCountryResults'))}</p>
  </div>`;
}

export const inputs = {
  'country-search'(ctx, dataset, event, element) {
    const select = document.getElementById(dataset.countrySearch);
    if (!select) return;
    const query = element.value.trim().toLowerCase();
    let visible = 0;
    for (const option of select.querySelectorAll('[data-country-option]')) {
      const match = !query || option.dataset.search.includes(query);
      option.hidden = !match;
      if (match) visible += 1;
    }
    const empty = document.getElementById(`${dataset.countrySearch}-search-empty`);
    if (empty) empty.hidden = visible > 0;
  },
};
