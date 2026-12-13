import type { AnyMediaType, MediaType, RawMedia, TitleDetail } from './types';

/** The single shape every card, row and grid renders, whatever endpoint it came from. */
export interface MediaSummary {
  id: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  rating: number | null;
  voteCount: number;
  year: number | null;
  date: string | null;
  overview: string;
  genreIds: number[];
}

export const POSTER_SIZES = '(min-width: 1536px) 14vw, (min-width: 1024px) 18vw, (min-width: 640px) 28vw, 45vw';

export function mediaPath(item: Pick<MediaSummary, 'mediaType' | 'id'>): string {
  return `/${item.mediaType}/${item.id}`;
}

export interface PersonSummary {
  id: number;
  name: string;
  profilePath: string | null;
  department: string | null;
  knownFor: string[];
}

export function mediaTypeOf(item: RawMedia, fallback?: AnyMediaType): AnyMediaType {
  if (item.media_type) return item.media_type;
  if (fallback) return fallback;
  if (item.title !== undefined || item.release_date !== undefined) return 'movie';
  if (item.profile_path !== undefined || item.known_for_department !== undefined) return 'person';
  return 'tv';
}

export function yearOf(date?: string | null): number | null {
  if (!date) return null;
  const year = Number.parseInt(date.slice(0, 4), 10);
  return Number.isFinite(year) ? year : null;
}

export function titleOf(item: Pick<RawMedia, 'title' | 'name' | 'original_title' | 'original_name'>): string {
  return item.title || item.name || item.original_title || item.original_name || 'Untitled';
}

export function toSummary(item: RawMedia, fallback: MediaType = 'movie'): MediaSummary {
  const type = mediaTypeOf(item, fallback);
  const date = item.release_date || item.first_air_date || null;
  return {
    id: item.id,
    mediaType: type === 'tv' ? 'tv' : 'movie',
    title: titleOf(item),
    posterPath: item.poster_path ?? null,
    backdropPath: item.backdrop_path ?? null,
    rating: item.vote_count ? (item.vote_average ?? null) : null,
    voteCount: item.vote_count ?? 0,
    year: yearOf(date),
    date,
    overview: item.overview ?? '',
    genreIds: item.genre_ids ?? [],
  };
}

export function toPerson(item: RawMedia): PersonSummary {
  return {
    id: item.id,
    name: titleOf(item),
    profilePath: item.profile_path ?? null,
    department: item.known_for_department ?? null,
    knownFor: (item.known_for ?? []).map(titleOf).slice(0, 3),
  };
}

/** Summaries for a mixed list, keeping only films and series and dropping repeats. */
export function toSummaries(items: RawMedia[], fallback: MediaType = 'movie'): MediaSummary[] {
  const seen = new Set<string>();
  const out: MediaSummary[] = [];
  for (const item of items) {
    if (mediaTypeOf(item, fallback) === 'person') continue;
    const summary = toSummary(item, fallback);
    const key = `${summary.mediaType}:${summary.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(summary);
  }
  return out;
}

export function uniqueById<T extends { id: number }>(items: T[]): T[] {
  const seen = new Set<number>();
  return items.filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)));
}

export function formatRuntime(minutes?: number | null): string | null {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function formatRating(rating?: number | null): string | null {
  return rating ? rating.toFixed(1) : null;
}

const compactMoney = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});

export function formatMoney(amount?: number | null): string | null {
  return amount && amount > 0 ? compactMoney.format(amount) : null;
}

export function formatDate(date?: string | null, style: 'long' | 'short' = 'long'): string | null {
  if (!date) return null;
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    year: 'numeric',
  });
}

export function languageName(code?: string | null): string | null {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function regionName(code: string): string {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Typical runtime of a title in minutes; for series, one episode. */
export function runtimeOf(detail: TitleDetail): number | null {
  if (detail.runtime) return detail.runtime;
  const runs = detail.episode_run_time ?? [];
  if (runs.length === 0) return null;
  return Math.round(runs.reduce((a, b) => a + b, 0) / runs.length);
}

/** Age certification for a region, falling back to the US rating. */
export function certificationOf(detail: TitleDetail, region: string): string | null {
  const pick = (code: string) => {
    const movie = detail.release_dates?.results
      .find((r) => r.iso_3166_1 === code)
      ?.release_dates.find((d) => d.certification)?.certification;
    const tv = detail.content_ratings?.results.find((r) => r.iso_3166_1 === code)?.rating;
    return movie || tv || null;
  };
  return pick(region) ?? pick('US');
}

export function pickTrailer<T extends { site: string; type: string; official?: boolean }>(videos: T[] = []): T | null {
  const youtube = videos.filter((v) => v.site === 'YouTube');
  return (
    youtube.find((v) => v.type === 'Trailer' && v.official) ??
    youtube.find((v) => v.type === 'Trailer') ??
    youtube.find((v) => v.type === 'Teaser') ??
    youtube[0] ??
    null
  );
}

export function ageOn(birthday: string, until?: string | null): number | null {
  const born = new Date(birthday);
  const end = until ? new Date(until) : new Date();
  if (Number.isNaN(born.getTime())) return null;
  let age = end.getFullYear() - born.getFullYear();
  const beforeBirthday =
    end.getMonth() < born.getMonth() || (end.getMonth() === born.getMonth() && end.getDate() < born.getDate());
  if (beforeBirthday) age -= 1;
  return age;
}

export function pluralize(count: number, one: string, many = `${one}s`): string {
  return `${count.toLocaleString('en-US')} ${count === 1 ? one : many}`;
}
