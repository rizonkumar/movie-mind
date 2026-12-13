import { infiniteQueryOptions, keepPreviousData, queryOptions } from '@tanstack/react-query';
import { tmdb, type QueryParams } from './client';
import { toPerson, toSummaries, uniqueById, type MediaSummary, type PersonSummary } from './media';
import type {
  CollectionDetail,
  Genre,
  MediaType,
  Paged,
  PersonDetail,
  Provider,
  RawMedia,
  SeasonDetail,
  TitleDetail,
  Video,
} from './types';

/** TMDB refuses pages past 500. */
const MAX_PAGE = 500;
const HOUR = 60 * 60 * 1000;

export type TrendingMedia = 'all' | MediaType;
export type TrendingWindow = 'day' | 'week';

function nextPage(last: Paged<unknown>): number | undefined {
  return last.page < Math.min(last.total_pages, MAX_PAGE) ? last.page + 1 : undefined;
}

/** Infinite list of films and series for any paged endpoint, flattened and de-duplicated. */
function mediaInfinite(key: readonly unknown[], path: string, params: QueryParams, fallback: MediaType = 'movie') {
  return infiniteQueryOptions({
    queryKey: key,
    queryFn: ({ pageParam, signal }) => tmdb<Paged<RawMedia>>(path, { ...params, page: pageParam }, signal),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    select: (data): { items: MediaSummary[]; total: number } => ({
      items: toSummaries(
        data.pages.flatMap((p) => p.results),
        fallback,
      ),
      total: data.pages[0]?.total_results ?? 0,
    }),
  });
}

/** First page of a list endpoint as summaries, for rows. */
function mediaRow(key: readonly unknown[], path: string, params: QueryParams = {}, fallback: MediaType = 'movie') {
  return queryOptions({
    queryKey: key,
    queryFn: ({ signal }) => tmdb<Paged<RawMedia>>(path, params, signal),
    select: (data) => toSummaries(data.results, fallback),
  });
}

export const tmdbQueries = {
  trending: (media: TrendingMedia, window: TrendingWindow) =>
    mediaRow(['trending', media, window], `/trending/${media}/${window}`),

  trendingInfinite: (media: TrendingMedia, window: TrendingWindow) =>
    mediaInfinite(['trending', media, window, 'infinite'], `/trending/${media}/${window}`, {}),

  list: (mediaType: MediaType, list: string, region: string) =>
    mediaRow([mediaType, 'list', list, region], `/${mediaType}/${list}`, { region }, mediaType),

  discover: (mediaType: MediaType, params: QueryParams) =>
    ({ ...mediaInfinite(['discover', mediaType, params], `/discover/${mediaType}`, params, mediaType), placeholderData: keepPreviousData }),

  recommendations: (mediaType: MediaType, id: number) =>
    mediaRow([mediaType, id, 'recommendations'], `/${mediaType}/${id}/recommendations`, {}, mediaType),

  popularPeople: () =>
    infiniteQueryOptions({
      queryKey: ['people', 'popular'],
      queryFn: ({ pageParam, signal }) => tmdb<Paged<RawMedia>>('/person/popular', { page: pageParam }, signal),
      initialPageParam: 1,
      getNextPageParam: nextPage,
      select: (data): { items: PersonSummary[]; total: number } => ({
        items: uniqueById(data.pages.flatMap((p) => p.results).map(toPerson)),
        total: data.pages[0]?.total_results ?? 0,
      }),
    }),

  title: (mediaType: MediaType, id: number) =>
    queryOptions({
      queryKey: [mediaType, id, 'detail'],
      queryFn: ({ signal }) =>
        tmdb<TitleDetail>(
          `/${mediaType}/${id}`,
          {
            append_to_response: [
              mediaType === 'tv' ? 'aggregate_credits' : 'credits',
              'videos',
              'recommendations',
              'similar',
              'watch/providers',
              'external_ids',
              mediaType === 'tv' ? 'content_ratings' : 'release_dates',
              'images',
              'keywords',
              'reviews',
            ].join(','),
            // Images with no text plus English ones; the rest are mostly localised posters.
            include_image_language: 'en,null',
          },
          signal,
        ),
    }),

  season: (tvId: number, season: number) =>
    queryOptions({
      queryKey: ['tv', tvId, 'season', season],
      queryFn: ({ signal }) => tmdb<SeasonDetail>(`/tv/${tvId}/season/${season}`, {}, signal),
    }),

  collection: (id: number) =>
    queryOptions({
      queryKey: ['collection', id],
      queryFn: ({ signal }) => tmdb<CollectionDetail>(`/collection/${id}`, {}, signal),
    }),

  videos: (mediaType: MediaType, id: number) =>
    queryOptions({
      queryKey: [mediaType, id, 'videos'],
      queryFn: ({ signal }) => tmdb<{ results: Video[] }>(`/${mediaType}/${id}/videos`, {}, signal),
      select: (data) => data.results,
    }),

  person: (id: number) =>
    queryOptions({
      queryKey: ['person', id],
      queryFn: ({ signal }) =>
        tmdb<PersonDetail>(`/person/${id}`, { append_to_response: 'combined_credits,external_ids,images' }, signal),
    }),

  genres: (mediaType: MediaType) =>
    queryOptions({
      queryKey: ['genres', mediaType],
      queryFn: ({ signal }) => tmdb<{ genres: Genre[] }>(`/genre/${mediaType}/list`, {}, signal),
      select: (data) => data.genres,
      staleTime: 24 * HOUR,
    }),

  providers: (mediaType: MediaType, region: string) =>
    queryOptions({
      queryKey: ['providers', mediaType, region],
      queryFn: ({ signal }) =>
        tmdb<{ results: Provider[] }>(`/watch/providers/${mediaType}`, { watch_region: region }, signal),
      select: (data) =>
        [...data.results]
          .sort((a, b) => (a.display_priority ?? 999) - (b.display_priority ?? 999))
          .slice(0, 16),
      staleTime: 24 * HOUR,
    }),

  keyword: (id: number) =>
    queryOptions({
      queryKey: ['keyword', id],
      queryFn: ({ signal }) => tmdb<Genre>(`/keyword/${id}`, {}, signal),
      staleTime: 24 * HOUR,
    }),

  regions: () =>
    queryOptions({
      queryKey: ['regions'],
      queryFn: ({ signal }) =>
        tmdb<{ results: { iso_3166_1: string; english_name: string }[] }>('/watch/providers/regions', {}, signal),
      select: (data) =>
        data.results
          .map((r) => ({ code: r.iso_3166_1, name: r.english_name }))
          .sort((a, b) => a.name.localeCompare(b.name)),
      staleTime: 24 * HOUR,
    }),

  search: (query: string) =>
    queryOptions({
      queryKey: ['search', query],
      queryFn: ({ signal }) => tmdb<Paged<RawMedia>>('/search/multi', { query, include_adult: false }, signal),
      enabled: query.trim().length > 0,
      placeholderData: keepPreviousData,
      staleTime: 10 * 60 * 1000,
    }),
};
