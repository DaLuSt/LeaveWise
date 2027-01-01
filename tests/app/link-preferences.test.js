import { describe, it, expect } from 'vitest';
import {
  readLinkPreferences,
  buildShareUrl,
  syncUrlWithState,
} from '../../src/app/link-preferences.js';

describe('shareable link preferences', () => {
  it('reads supported language and country from the query string', () => {
    expect(readLinkPreferences('?lang=fr&country=FR')).toEqual({ language: 'fr', country: 'FR' });
    expect(readLinkPreferences('?country=ES&lang=de')).toEqual({ language: 'de', country: 'ES' });
  });

  it('keeps language and country independent', () => {
    expect(readLinkPreferences('?lang=de')).toEqual({ language: 'de' });
    expect(readLinkPreferences('?country=HR')).toEqual({ country: 'HR' });
    expect(readLinkPreferences('')).toEqual({});
  });

  it('ignores unsupported or unknown values', () => {
    expect(readLinkPreferences('?lang=xx&country=XX')).toEqual({});
    expect(readLinkPreferences('?lang=fr&country=XX')).toEqual({ language: 'fr' });
    expect(readLinkPreferences('?lang=fr&country=PT')).toEqual({ language: 'fr', country: 'PT' });
  });

  it('builds a shareable URL with language and country', () => {
    const url = buildShareUrl('https://DaLuSt.github.io/LeaveWise/#/dashboard', 'fr', 'FR');
    expect(url).toContain('lang=fr');
    expect(url).toContain('country=FR');
    expect(url).toContain('/LeaveWise/');
    // The hash route is preserved.
    expect(url).toContain('#/dashboard');
  });

  it('does not throw outside the browser when syncing the address bar', () => {
    expect(() => syncUrlWithState({ settings: { language: 'nl', country: 'NL' } })).not.toThrow();
  });
});
