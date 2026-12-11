import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createPwaManifest,
  GITHUB_PAGES_BASE,
  normalizeBasePath,
  resolveBasePath,
} from './pwa';

test('normalizeBasePath normalizes empty, root, and subpath values', () => {
  assert.equal(normalizeBasePath(undefined), '/');
  assert.equal(normalizeBasePath(''), '/');
  assert.equal(normalizeBasePath('/'), '/');
  assert.equal(normalizeBasePath('thequietgrid'), '/thequietgrid/');
  assert.equal(normalizeBasePath('/thequietgrid'), '/thequietgrid/');
  assert.equal(normalizeBasePath('/thequietgrid/'), '/thequietgrid/');
});

test('resolveBasePath uses GitHub Pages subpath in GitHub Actions and root locally', () => {
  assert.equal(resolveBasePath({}), '/');
  assert.equal(resolveBasePath({ GITHUB_ACTIONS: 'false' }), '/');
  assert.equal(resolveBasePath({ GITHUB_ACTIONS: 'true' }), GITHUB_PAGES_BASE);
  assert.equal(
    resolveBasePath({ GITHUB_ACTIONS: 'true', VITE_BASE_PATH: '/custom' }),
    '/custom/',
  );
});

test('createPwaManifest scopes start_url, scope, id, and icons to root when base is /', () => {
  const manifest = createPwaManifest('/');
  assert.equal(manifest.id, '/');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.scope, '/');
  assert.equal(manifest.display, 'standalone');
  assert.deepEqual(
    manifest.icons.map((i) => i.src),
    ['/pwa-192x192.png', '/pwa-512x512.png', '/pwa-maskable-512x512.png'],
  );
});

test('createPwaManifest scopes start_url, scope, id, and icons to subpath on GitHub Pages', () => {
  const manifest = createPwaManifest('/thequietgrid/');
  assert.equal(manifest.id, '/thequietgrid/');
  assert.equal(manifest.start_url, '/thequietgrid/');
  assert.equal(manifest.scope, '/thequietgrid/');
  assert.equal(manifest.display, 'standalone');
  assert.deepEqual(
    manifest.icons.map((i) => i.src),
    [
      '/thequietgrid/pwa-192x192.png',
      '/thequietgrid/pwa-512x512.png',
      '/thequietgrid/pwa-maskable-512x512.png',
    ],
  );
});
