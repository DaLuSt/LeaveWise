/**
 * Privacy and security statement tests: the route resolves, and the statement
 * renders localized content in every supported language without undefined
 * values (no backend, local-only storage, no personal data processing).
 */

import { describe, it, expect } from 'vitest';
import { getRouteFromHash, getHashForRoute } from '../../src/app/router.js';
import { createDefaultState } from '../../src/services/storage-service.js';
import { Translator } from '../../src/i18n/translator.js';
import { createFormatters } from '../../src/components/dom.js';
import * as privacy from '../../src/components/privacy.js';
import nl from '../../src/i18n/translations/nl.json';
import en from '../../src/i18n/translations/en.json';
import fr from '../../src/i18n/translations/fr.json';
import de from '../../src/i18n/translations/de.json';
import es from '../../src/i18n/translations/es.json';

const translations = { nl, en, fr, de, es };

function createCtx(language) {
  const translator = new Translator(translations, { currentLanguage: language });
  const ctx = {
    state: createDefaultState(new Date('2025-06-15T12:00:00Z')),
    ui: {},
    lang: language,
    t: (key, params) => translator.t(key, params),
  };
  Object.assign(ctx, createFormatters(ctx));
  return ctx;
}

describe('privacy route', () => {
  it('resolves the #/privacy hash', () => {
    expect(getRouteFromHash('#/privacy')).toBe('privacy');
    expect(getHashForRoute('privacy')).toBe('#/privacy');
  });
});

describe('privacy and security statement', () => {
  for (const [code, dict] of Object.entries(translations)) {
    it(`renders localized content in ${code}`, () => {
      const html = privacy.render(createCtx(code));
      expect(html).toContain(`<h1>${dict.privacy.title}</h1>`);
      expect(html).toContain(dict.privacy.intro);
      expect(html).toContain(dict.privacy.storedTitle);
      expect(html).toContain(dict.privacy.personalDataTitle);
      expect(html).toContain(dict.privacy.securityTitle);
      expect(html).not.toContain('undefined');
    });
  }

  it('states local-only storage and no personal data processing in Dutch', () => {
    const html = privacy.render(createCtx('nl'));
    expect(html).toContain('LocalStorage');
    expect(html).toContain('geen persoonsgegevens');
    expect(html).toContain('zonder backend');
  });
});
