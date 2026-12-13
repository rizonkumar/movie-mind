import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { MediaCard } from '@/components/media/MediaCard';
import { MediaRail } from '@/components/media/MediaRail';
import { RankedRail } from '@/components/media/RankedRail';
import { RailSection } from '@/components/media/Rail';
import { Segmented } from '@/components/ui/Segmented';
import { useDocumentTitle } from '@/lib/hooks/useDocumentTitle';
import { formatDate, regionName } from '@/lib/tmdb/media';
import { tmdbQueries, type TrendingMedia } from '@/lib/tmdb/queries';
import { useAppSelector } from '@/store';
import { HomeHero } from './HomeHero';

const TRENDING_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'movie', label: 'Films' },
  { value: 'tv', label: 'Series' },
] as const;

function RecentlyViewed() {
  const viewed = useAppSelector((s) => s.history.viewed);
  const titles = viewed.filter((v) => v.mediaType !== 'person').slice(0, 12);
  if (titles.length === 0) return null;
  return (
    <RailSection title="Pick up where you left off">
        {titles.map((v) => (
          <MediaCard
            key={`${v.mediaType}-${v.id}`}
            item={{
              id: v.id,
              mediaType: v.mediaType === 'tv' ? 'tv' : 'movie',
              title: v.title,
              posterPath: v.imagePath,
              backdropPath: null,
              rating: null,
              voteCount: 0,
              year: v.year,
              date: null,
              overview: '',
              genreIds: [],
            }}
            showType
          />
        ))}
    </RailSection>
  );
}

/** Recommendations seeded by the title most recently saved to the watchlist or favourites. */
function BecauseYouSaved() {
  const seed = useAppSelector((s) =>
    [...Object.values(s.library.watchlist), ...Object.values(s.library.favorites)].sort((a, b) => b.addedAt - a.addedAt)[0],
  );
  const query = useQuery({
    ...tmdbQueries.recommendations(seed?.mediaType ?? 'movie', seed?.id ?? 0),
    enabled: Boolean(seed),
  });
  if (!seed) return null;
  return <MediaRail title={`Because you saved ${seed.title}`} query={query} hideWhenEmpty />;
}

export default function HomePage() {
  useDocumentTitle(null);
  const region = useAppSelector((s) => s.prefs.region);
  const [trendingType, setTrendingType] = useState<TrendingMedia>('all');

  const trending = useQuery(tmdbQueries.trending(trendingType, 'day'));
  const topWeek = useQuery(tmdbQueries.trending('movie', 'week'));
  const inCinemas = useQuery(tmdbQueries.list('movie', 'now_playing', region));
  const upcoming = useQuery(tmdbQueries.list('movie', 'upcoming', region));
  const onAir = useQuery(tmdbQueries.list('tv', 'on_the_air', region));
  const topRated = useQuery(tmdbQueries.list('movie', 'top_rated', region));
  const place = regionName(region);

  return (
    <div className="flex flex-col gap-12 sm:gap-14">
      <HomeHero />
      <RecentlyViewed />
      <MediaRail
        title="Trending today"
        query={trending}
        seeAll={`/trending?type=${trendingType}`}
        showType={trendingType === 'all'}
        actions={<Segmented label="Trending type" value={trendingType} options={TRENDING_OPTIONS} onChange={setTrendingType} />}
      />
      <RankedRail title="Top 10 films this week" note="Ranked by how much the world is watching" query={topWeek} />
      <BecauseYouSaved />
      <MediaRail title="In cinemas" note={`Now playing in ${place}`} query={inCinemas} seeAll="/movies?sort=release" />
      <MediaRail
        title="Coming soon"
        note={`Release dates for ${place}`}
        query={upcoming}
        caption={(item) => formatDate(item.date, 'short')}
      />
      <MediaRail title="Series on air" note="New episodes this week" query={onAir} seeAll="/tv" />
      <MediaRail title="All-time best rated" query={topRated} seeAll="/movies?sort=rating" />
    </div>
  );
}
