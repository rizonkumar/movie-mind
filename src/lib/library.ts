import { runtimeOf, titleOf, yearOf } from '@/lib/tmdb/media';
import type { MediaType, TitleDetail } from '@/lib/tmdb/types';
import type { LibraryItem } from '@/store/librarySlice';

/** What the library keeps about a title: enough to render it and total up watch time offline. */
export function toLibraryItem(detail: TitleDetail, mediaType: MediaType): Omit<LibraryItem, 'addedAt'> {
  const perEpisode = runtimeOf(detail);
  const runtime =
    mediaType === 'tv' && perEpisode && detail.number_of_episodes ? perEpisode * detail.number_of_episodes : perEpisode;
  return {
    id: detail.id,
    mediaType,
    title: titleOf(detail),
    posterPath: detail.poster_path ?? null,
    backdropPath: detail.backdrop_path ?? null,
    rating: detail.vote_count ? (detail.vote_average ?? null) : null,
    year: yearOf(detail.release_date || detail.first_air_date),
    runtime,
    genres: (detail.genres ?? []).map((g) => g.name),
  };
}
