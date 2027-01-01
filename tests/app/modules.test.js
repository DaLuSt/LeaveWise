/**
 * Module smoke tests: importing every application module verifies that all
 * imports/exports link correctly (no missing exports, no syntax errors).
 * main.js is excluded because it boots the DOM application on import.
 */

import { describe, it, expect } from 'vitest';

describe('application modules', () => {
  it('imports all layers without errors', async () => {
    const modules = await Promise.all([
      import('../../src/app/application-config.js'),
      import('../../src/app/initialization.js'),
      import('../../src/app/router.js'),
      import('../../src/app/state.js'),
      import('../../src/components/navigation.js'),
      import('../../src/components/dashboard.js'),
      import('../../src/components/statistics.js'),
      import('../../src/components/calendar.js'),
      import('../../src/components/vacation-calculator.js'),
      import('../../src/components/recommendations.js'),
      import('../../src/components/settings.js'),
      import('../../src/components/dom.js'),
      import('../../src/services/storage-service.js'),
      import('../../src/services/planning-service.js'),
      import('../../src/services/export-service.js'),
      import('../../src/services/import-service.js'),
      import('../../src/i18n/index.js'),
    ]);
    expect(modules).toHaveLength(17);
  });

  it('exposes the external sponsorship link configurations', async () => {
    const { APPLICATION_CONFIG } = await import('../../src/app/application-config.js');
    expect(APPLICATION_CONFIG.sponsorUrl).toBe('https://github.com/sponsors/DaLuSt');
    expect(APPLICATION_CONFIG.coffeeUrl).toBe('https://buymeacoffee.com/dalust');
  });

  it('every page component exposes render plus action/form/change maps', async () => {
    const pages = [
      await import('../../src/components/dashboard.js'),
      await import('../../src/components/calendar.js'),
      await import('../../src/components/vacation-calculator.js'),
      await import('../../src/components/recommendations.js'),
      await import('../../src/components/settings.js'),
    ];
    for (const page of pages) {
      expect(typeof page.render).toBe('function');
      expect(typeof page.actions).toBe('object');
      expect(typeof page.forms).toBe('object');
      expect(typeof page.changes).toBe('object');
    }
  });

  it('renders every page to HTML in every supported language without undefined values', async () => {
    const { createDefaultState } = await import('../../src/services/storage-service.js');
    const { Translator } = await import('../../src/i18n/translator.js');
    const translations = {};
    for (const code of ['nl', 'en', 'fr', 'de', 'es']) {
      translations[code] = (await import(`../../src/i18n/translations/${code}.json`)).default;
    }
    const { createFormatters } = await import('../../src/components/dom.js');

    const state = createDefaultState(new Date('2025-06-15T12:00:00Z'));
    const translator = new Translator(translations);
    const ctx = {
      state,
      ui: {},
      lang: 'nl',
      todayISO: '2025-06-15',
      t: (key, params) => translator.t(key, params),
      rerender() {},
      navigate() {},
      updateState() {},
    };
    Object.assign(ctx, createFormatters(ctx));

    const pages = [
      await import('../../src/components/dashboard.js'),
      await import('../../src/components/calendar.js'),
      await import('../../src/components/vacation-calculator.js'),
      await import('../../src/components/recommendations.js'),
      await import('../../src/components/settings.js'),
      await import('../../src/components/privacy.js'),
    ];
    for (const code of Object.keys(translations)) {
      translator.setLanguage(code);
      ctx.lang = code;
      for (const page of pages) {
        const html = page.render(ctx);
        expect(typeof html).toBe('string');
        expect(html.length).toBeGreaterThan(100);
        expect(html, `${code}: ${page === pages[0] ? 'dashboard' : 'page'}`).not.toContain('undefined');
        expect(html).not.toContain('[object Object]');
      }
    }
  });
});
