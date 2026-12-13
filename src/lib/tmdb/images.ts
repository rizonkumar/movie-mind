const IMAGE_BASE = 'https://image.tmdb.org/t/p/';

export type PosterSize = 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780';
export type BackdropSize = 'w300' | 'w780' | 'w1280' | 'original';
export type ProfileSize = 'w45' | 'w185' | 'h632';
export type ImageSize = PosterSize | BackdropSize | ProfileSize;

function withProxy(url: string): string {
  const proxy = (import.meta.env.VITE_TMDB_IMAGE_PROXY as string | undefined)?.trim();
  if (!proxy) return url;
  if (proxy.endsWith('?url=')) return proxy + encodeURIComponent(url);
  return proxy + url;
}

export function tmdbImage(path: string | null | undefined, size: ImageSize): string | null {
  if (!path) return null;
  return withProxy(`${IMAGE_BASE}${size}${path.startsWith('/') ? path : `/${path}`}`);
}

/** A srcset over the widths TMDB actually serves, so the browser picks one for the slot. */
export function tmdbSrcSet(path: string | null | undefined, sizes: (PosterSize | BackdropSize)[]): string | undefined {
  if (!path) return undefined;
  return sizes
    .filter((size) => size !== 'original')
    .map((size) => `${tmdbImage(path, size)} ${size.slice(1)}w`)
    .join(', ');
}
