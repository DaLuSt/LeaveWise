/**
 * PWA and offline tests (issue #5):
 * - the manifest is complete and subpath-safe (relative start_url/scope);
 * - the service worker precaches the complete app shell and uses an update
 *   strategy that never gets stuck in an old cache;
 * - the app registers the worker and the deploy copies it to the site root.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');

function collectFiles(dir) {
  const files = [];
  for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...collectFiles(path));
    else files.push(path.split('\\').join('/'));
  }
  return files;
}

describe('PWA manifest', () => {
  const manifest = JSON.parse(read('public/manifest.json'));

  it('is installable as a standalone app', () => {
    expect(manifest.name).toBeTruthy();
    expect(manifest.short_name).toBeTruthy();
    expect(manifest.display).toBe('standalone');
    expect(manifest.theme_color).toBeTruthy();
    expect(manifest.background_color).toBeTruthy();
  });

  it('uses relative start_url and scope for repository subpaths', () => {
    expect(manifest.start_url.startsWith('/')).toBe(false);
    expect(manifest.scope.startsWith('/')).toBe(false);
  });

  it('has 192 and 512 PNG icons that exist on disk', () => {
    const pngIcons = manifest.icons.filter((icon) => icon.type === 'image/png');
    expect(pngIcons.map((icon) => icon.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']));
    for (const icon of manifest.icons) {
      expect(existsSync(join(root, 'public', icon.src.replace(/^\.\//, ''))), icon.src).toBe(true);
    }
  });
});

describe('service worker', () => {
  const sw = read('sw.js');

  it('is syntactically valid JavaScript', () => {
    expect(() => new Function(sw)).not.toThrow();
  });

  it('precaches the complete app shell', () => {
    const block = sw.match(/const APP_SHELL_PATHS = \[([\s\S]*?)\];/);
    expect(block).not.toBeNull();
    const paths = [...block[1].matchAll(/"([^"]+)"|'([^']*)'/g)].map((match) => match[1] ?? match[2]);
    const expected = ['index.html', ...collectFiles('src'), ...collectFiles('public')].sort();
    expect([...paths].filter(Boolean).sort()).toEqual(expected);
    for (const path of paths) {
      if (path) expect(existsSync(join(root, path)), path).toBe(true);
    }
  });

  it('uses an update strategy that clears old caches and claims clients', () => {
    expect(sw).toContain('skipWaiting');
    expect(sw).toContain('clients.claim');
    expect(sw).toContain('caches.delete');
    expect(sw).toContain('CACHE_NAME');
  });

  it('is network-first with a cache fallback for offline use', () => {
    expect(sw).toContain('fetch(request)');
    expect(sw).toContain('caches.match');
    expect(sw).toContain("request.mode === 'navigate'");
  });
});

describe('registration and deployment', () => {
  it('registers the worker from the app entry point', () => {
    const main = read('src/main.js');
    expect(main).toContain('serviceWorker.register');
    expect(main).toContain('../sw.js');
  });

  it('copies sw.js to the site root on GitHub Pages', () => {
    const deploy = read('.github/workflows/deploy.yml');
    expect(deploy).toContain('cp sw.js _site/');
  });
});
