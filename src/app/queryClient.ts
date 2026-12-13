import { QueryClient } from '@tanstack/react-query';
import { TmdbError } from '@/lib/tmdb/client';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      // Never retry what a retry cannot fix (missing token, 401, 404); back off on the rest.
      retry: (count, error) => !(error instanceof TmdbError && !error.retryable) && count < 2,
    },
  },
});
