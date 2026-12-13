import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import type { MediaType } from '@/lib/tmdb/types';

export const PLAY_PARAM = 'play';
export const VIDEO_PARAM = 'video';

export function parsePlayParam(value: string | null): { mediaType: MediaType; id: number } | null {
  const match = value?.match(/^(movie|tv)-(\d+)$/);
  if (!match) return null;
  return { mediaType: match[1] as MediaType, id: Number(match[2]) };
}

/**
 * Opens the player by adding ?play=movie-123 (and &video=<key> for a specific clip),
 * so Back closes it and the link can be shared.
 */
export function usePlayTrailer() {
  const [, setParams] = useSearchParams();
  return useCallback(
    (mediaType: MediaType, id: number, videoKey?: string) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set(PLAY_PARAM, `${mediaType}-${id}`);
          if (videoKey) next.set(VIDEO_PARAM, videoKey);
          else next.delete(VIDEO_PARAM);
          return next;
        },
        { preventScrollReset: true },
      );
    },
    [setParams],
  );
}
