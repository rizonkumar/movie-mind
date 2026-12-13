# Movie Mind

Find something worth watching. Movie Mind is a film and TV discovery app built on the [TMDB](https://www.themoviedb.org/) API: trending rails, filterable discovery, deep detail pages, trailers and a personal library that stays in your browser.

**Live:** https://movie-mind-rizon.netlify.app/

## Features

- **Home:** a featured hero, trending, top 10 this week, in cinemas, coming soon, series on air, all-time best rated, recently viewed, and recommendations based on your library.
- **Discover movies and series:** filter by genre, year range, rating and streaming provider in your region, narrow by a keyword picked on any title page, and sort the results. Filters live in the URL, so they can be shared.
- **Detail pages** (one TMDB request each, via `append_to_response`):
  - Overview: tagline, key crew, top cast, facts (budget, revenue, release dates by type, countries, languages, keywords, social links), where to watch by region, collection, recommendations and similar titles.
  - Tabs for full cast & crew by department, seasons and episodes, videos, an image gallery with a lightbox, and reviews.
- **People:** biography, photos, also-known-as, and acting and crew filmographies sorted by year.
- **Trailers:** an in-app player driven by the URL (`?play=movie-123`), so it is deep-linkable and the back button closes it.
- **Command palette:** <kbd>⌘K</kbd> or <kbd>/</kbd> for search across movies, series and people, with recent searches.
- **Library:**
  - favourites, watchlist and watched lists, with stats;
  - JSON export and import;
  - stored in localStorage, with migration of the old v1 data.
- **Region aware:** watch providers and certifications follow your chosen region.
- **Light and dark themes**, a collapsible sidebar (<kbd>[</kbd>) and a mobile tab bar.
- **Resilient states:** layout-matched skeletons, typed error states with retry, a film-strip 404 and a route error screen.

## Stack

| Area | Choice |
| --- | --- |
| UI | React 19, TypeScript 6 |
| Build | Vite 8 |
| Styling | Tailwind CSS v4 with OKLCH design tokens (see [DESIGN.md](DESIGN.md)) |
| Routing | React Router 8 (data router, lazy routes) |
| Server state | TanStack Query 5 |
| Client state | Redux Toolkit (library, preferences, history; persisted) |
| Icons and type | Hugeicons; Big Shoulders Display, Hanken Grotesk, JetBrains Mono |
| Tests and lint | Vitest, ESLint 10 flat config |

## Getting started

```bash
nvm use               # Node 24
npm install
cp .env.example .env  # add your TMDB v4 read access token
npm run dev
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Typecheck and production build |
| `npm run lint` | ESLint, zero warnings allowed |
| `npm run typecheck` | `tsc -b` |
| `npm test` | Vitest |

## Project structure

```
src/
  app/          router, shell, query client, error and 404 screens
  components/   ui primitives, layout, media cards and rails, search palette
  features/     home, browse, title, person, library pages
  lib/          TMDB client, query factories, formatters, hooks
  store/        Redux slices and persistence
  styles/       tokens and global CSS
```

This product uses the TMDB API but is not endorsed or certified by TMDB.
