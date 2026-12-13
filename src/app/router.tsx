import { createBrowserRouter, Navigate } from 'react-router';
import { AppShell } from './AppShell';
import { BootSkeleton } from './BootSkeleton';
import { Legacy } from './Legacy';
import { NotFound, RouteError } from './RouteError';

const lazyPage = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({
  Component: (await load()).default,
});

export const router = createBrowserRouter([
  {
    Component: AppShell,
    HydrateFallback: BootSkeleton,
    ErrorBoundary: RouteError,
    children: [
      {
        ErrorBoundary: RouteError,
        children: [
          { index: true, lazy: lazyPage(() => import('@/features/home/HomePage')) },
          { path: 'trending', lazy: lazyPage(() => import('@/features/browse/TrendingPage')) },
          { path: 'movies', lazy: lazyPage(() => import('@/features/browse/MoviesPage')) },
          { path: 'tv', lazy: lazyPage(() => import('@/features/browse/SeriesPage')) },
          { path: 'people', lazy: lazyPage(() => import('@/features/browse/PeoplePage')) },
          { path: 'movie/:id', lazy: lazyPage(() => import('@/features/title/MoviePage')) },
          { path: 'tv/:id', lazy: lazyPage(() => import('@/features/title/SeriesTitlePage')) },
          { path: 'person/:id', lazy: lazyPage(() => import('@/features/person/PersonPage')) },
          { path: 'library/:list?', lazy: lazyPage(() => import('@/features/library/LibraryPage')) },

          // 1.x URLs keep working.
          { path: 'popular', element: <Navigate to="/movies" replace /> },
          { path: 'tvshows', element: <Navigate to="/tv" replace /> },
          { path: 'favorites', element: <Navigate to="/library/favorites" replace /> },
          { path: 'watchlist', element: <Navigate to="/library/watchlist" replace /> },
          { path: 'watched', element: <Navigate to="/library/watched" replace /> },
          { path: 'movie/details/:id/*', element: <Legacy to={(id) => `/movie/${id}`} /> },
          { path: 'tv/details/:id/*', element: <Legacy to={(id) => `/tv/${id}`} /> },
          { path: 'people/details/:id', element: <Legacy to={(id) => `/person/${id}`} /> },

          { path: '*', Component: NotFound },
        ],
      },
    ],
  },
]);
