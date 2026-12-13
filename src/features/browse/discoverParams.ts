import type { QueryParams } from '@/lib/tmdb/client';
import type { MediaType } from '@/lib/tmdb/types';
import { parseIds } from '@/lib/hooks/useUrlState';

export const DISCOVER_DEFAULTS = { sort: 'popular', genres: '', from: '', to: '', rating: '', providers: '', keywords: '' };
export type DiscoverFilters = typeof DISCOVER_DEFAULTS;

export const SORT_OPTIONS = [
  { value: 'popular', label: 'Most popular' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'release', label: 'Newest first' },
  { value: 'revenue', label: 'Biggest box office' },
] as const;

export const RATING_OPTIONS = [
  { value: '', label: 'Any rating' },
  { value: '6', label: '6+' },
  { value: '7', label: '7+' },
  { value: '8', label: '8+' },
];

const dateField = (mediaType: MediaType) => (mediaType === 'movie' ? 'primary_release_date' : 'first_air_date');

/** Turns the URL filters into TMDB /discover parameters. Pure, so it is unit tested. */
export function buildDiscoverParams(mediaType: MediaType, filters: DiscoverFilters, region: string, today: string): QueryParams {
  const date = dateField(mediaType);
  const params: QueryParams = { include_adult: false, sort_by: 'popularity.desc' };

  switch (filters.sort) {
    case 'rating':
      params.sort_by = 'vote_average.desc';
      params['vote_count.gte'] = mediaType === 'movie' ? 500 : 250;
      break;
    case 'release':
      params.sort_by = `${date}.desc`;
      params[`${date}.lte`] = today;
      params['vote_count.gte'] = 10;
      break;
    case 'revenue':
      if (mediaType === 'movie') params.sort_by = 'revenue.desc';
      break;
  }

  const from = Number(filters.from);
  const to = Number(filters.to);
  if (from) params[`${date}.gte`] = `${Math.min(from, to || from)}-01-01`;
  if (to) {
    const end = `${Math.max(to, from || to)}-12-31`;
    const existing = params[`${date}.lte`];
    params[`${date}.lte`] = typeof existing === 'string' && existing < end ? existing : end;
  }

  if (filters.rating) {
    params['vote_average.gte'] = Number(filters.rating);
    params['vote_count.gte'] = Math.max(Number(params['vote_count.gte'] ?? 0), 50);
  }

  const genres = parseIds(filters.genres);
  if (genres.length) params.with_genres = genres.join(',');

  const keywords = parseIds(filters.keywords);
  if (keywords.length) params.with_keywords = keywords.join('|');

  const providers = parseIds(filters.providers);
  if (providers.length) {
    params.with_watch_providers = providers.join('|');
    params.watch_region = region;
    params.with_watch_monetization_types = 'flatrate|free|ads';
  }
  return params;
}

export function yearOptions(now = new Date()): { value: string; label: string }[] {
  const last = now.getFullYear() + 1;
  return Array.from({ length: last - 1919 }, (_, i) => String(last - i)).map((y) => ({ value: y, label: y }));
}
