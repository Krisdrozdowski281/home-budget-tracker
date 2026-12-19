/** Logo files, bundled with the app so they show offline. Keyed by file name without .svg. */
const files = import.meta.glob<string>('../assets/logos/*.svg', { eager: true, query: '?url', import: 'default' });

export const LOGOS: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -4), url]),
);

/** Logos drawn as a whole app-icon tile (wordmark on the brand colour), shown edge to edge. */
export const FULL_TILE_LOGOS = new Set(['primevideo', 'amazonprime', 'amazonmusic', 'hbomax']);
