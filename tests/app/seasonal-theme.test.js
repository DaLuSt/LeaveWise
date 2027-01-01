import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { applyTheme } from '../../src/app/initialization.js';
import { VACATION_THEMES } from '../../src/app/theme-palettes.js';
import { APPLICATION_CONFIG } from '../../src/app/application-config.js';

function createRoot() {
  const attributes = new Map();
  const variables = new Map();
  return {
    variables,
    style: {
      setProperty(name, value) {
        variables.set(name, value);
      },
      removeProperty(name) {
        variables.delete(name);
      },
    },
    setAttribute(name, value) {
      attributes.set(name, value);
    },
    removeAttribute(name) {
      attributes.delete(name);
    },
    getAttribute(name) {
      return attributes.get(name) ?? null;
    },
  };
}

describe('seasonal default theme', () => {
  let root;
  let originalDocument;

  beforeEach(() => {
    root = createRoot();
    originalDocument = globalThis.document;
    globalThis.document = { documentElement: root };
  });

  afterEach(() => {
    if (originalDocument === undefined) delete globalThis.document;
    else globalThis.document = originalDocument;
  });

  it('is the default for newly created states', () => {
    expect(APPLICATION_CONFIG.defaultTheme).toBe('seasonal');
  });

  it('changes the applied palette when the season changes', () => {
    applyTheme('seasonal', '2026-01-15');
    expect(root.getAttribute('data-theme')).toBe('snow');
    expect(root.variables.get('--color-primary')).toBe(VACATION_THEMES.snow['color-primary']);

    applyTheme('seasonal', '2026-07-15');
    expect(root.getAttribute('data-theme')).toBe('beach');
    expect(root.variables.get('--color-primary')).toBe(VACATION_THEMES.beach['color-primary']);

    applyTheme('seasonal', '2026-10-15');
    expect(root.getAttribute('data-theme')).toBe('mountain');

    applyTheme('seasonal', '2026-04-15');
    expect(root.getAttribute('data-theme')).toBe('light');
    expect(root.variables.size).toBe(0);
  });

  it('leaves manually selected themes unchanged', () => {
    applyTheme('dark', '2026-07-15');
    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(root.variables.size).toBe(0);

    applyTheme('snow', '2026-07-15');
    expect(root.getAttribute('data-theme')).toBe('snow');
    expect(root.variables.get('--color-primary')).toBe(VACATION_THEMES.snow['color-primary']);
  });
});
