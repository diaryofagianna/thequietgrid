export interface PwaManifestIcon {
  src: string;
  sizes: string;
  type: string;
  purpose: 'any' | 'maskable';
}

export interface PwaManifestConfig {
  id: string;
  name: string;
  short_name: string;
  description: string;
  theme_color: string;
  background_color: string;
  display: 'standalone';
  start_url: string;
  scope: string;
  lang: string;
  icons: PwaManifestIcon[];
}

export const GITHUB_PAGES_BASE = '/thequietgrid/';

export function normalizeBasePath(rawBase?: string): string {
  if (!rawBase || rawBase.trim() === '' || rawBase.trim() === '/') {
    return '/';
  }
  const trimmed = rawBase.trim();
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

export function resolveBasePath(
  env: Record<string, string | undefined>,
): string {
  if (env.VITE_BASE_PATH && env.VITE_BASE_PATH.trim() !== '') {
    return normalizeBasePath(env.VITE_BASE_PATH);
  }
  return env.GITHUB_ACTIONS === 'true' ? GITHUB_PAGES_BASE : '/';
}

export function createPwaManifest(basePath: string): PwaManifestConfig {
  const base = normalizeBasePath(basePath);
  return {
    id: base,
    name: 'Le Jardin de Nombres',
    short_name: 'Jardin 2048',
    description:
      'Un jeu poétique de 2048 dans un herbier numérique avec sauvegarde locale et mode hors ligne.',
    theme_color: '#FAF0DC',
    background_color: '#FAF0DC',
    display: 'standalone',
    start_url: base,
    scope: base,
    lang: 'fr',
    icons: [
      {
        src: `${base}pwa-192x192.png`,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${base}pwa-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: `${base}pwa-maskable-512x512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
