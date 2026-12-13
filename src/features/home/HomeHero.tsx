import { InformationCircleIcon, PlayIcon } from '@hugeicons/core-free-icons';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { usePlayTrailer } from '@/components/media/trailer';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Slate } from '@/components/ui/Slate';
import { ErrorState } from '@/components/ui/States';
import { TmdbImage } from '@/components/ui/TmdbImage';
import { cx } from '@/lib/cx';
import { formatRating, mediaPath } from '@/lib/tmdb/media';
import { tmdbQueries } from '@/lib/tmdb/queries';

const FEATURE_COUNT = 5;
const HERO_HEIGHT = 'h-[min(78svh,44rem)] min-h-[30rem]';

export function HomeHero() {
  const trending = useQuery(tmdbQueries.trending('all', 'day'));
  const featured = (trending.data ?? []).filter((item) => item.backdropPath).slice(0, FEATURE_COUNT);
  const [index, setIndex] = useState(0);
  const playTrailer = usePlayTrailer();
  const current = featured[Math.min(index, featured.length - 1)];

  if (trending.isPending) return <HomeHeroSkeleton />;
  if (trending.isError || !current) {
    return (
      <div className="gutter pt-6">
        <ErrorState error={trending.error} onRetry={() => void trending.refetch()} retrying={trending.isFetching} size="page" />
      </div>
    );
  }

  return (
    <section aria-label="Featured today" className={cx('relative isolate overflow-hidden bg-black text-white', HERO_HEIGHT)}>
      <div key={current.id} className="absolute inset-0 -z-10 animate-enter">
        <TmdbImage
          path={current.backdropPath}
          alt=""
          size="w1280"
          srcSetSizes={['w780', 'w1280']}
          sizes="100vw"
          priority
          className="object-[center_25%]"
        />
      </div>
      {/* Scrims keep text readable over any backdrop; they are functional, not decoration. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black/90 via-black/45 to-black/10" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-black/70 via-black/20 to-transparent" />

      <div className="gutter flex h-full flex-col justify-end gap-6 pt-20 pb-8 lg:flex-row lg:items-end lg:justify-between lg:pb-10">
        <div key={`copy-${current.id}`} className="flex max-w-2xl animate-enter flex-col items-start gap-4">
          <p className="font-mono text-xs tracking-[0.16em] text-accent uppercase">
            Now showing · No. {index + 1} today
          </p>
          <h1 className="font-display text-[clamp(2.75rem,8vw,5.5rem)] leading-[0.88] font-extrabold tracking-[-0.01em] uppercase text-balance">
            {current.title}
          </h1>
          <Slate
            tone="image"
            cells={[
              { label: 'Type', value: current.mediaType === 'tv' ? 'Series' : 'Film' },
              { label: 'Year', value: current.year },
              { label: 'Rating', value: formatRating(current.rating) },
              { label: 'Votes', value: current.voteCount ? current.voteCount.toLocaleString('en-US') : null },
            ]}
          />
          {current.overview && <p className="line-clamp-3 max-w-xl text-white/85 sm:text-[1.0625rem]">{current.overview}</p>}
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" icon={PlayIcon} onClick={() => playTrailer(current.mediaType, current.id)}>
              Play trailer
            </Button>
            <ButtonLink variant="onImage" icon={InformationCircleIcon} to={mediaPath(current)}>
              Details
            </ButtonLink>
          </div>
        </div>

        <div role="group" aria-label="Choose featured title" className="flex gap-2 overflow-x-auto no-scrollbar lg:shrink-0">
          {featured.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={i === index}
              aria-label={`Feature ${item.title}`}
              onClick={() => setIndex(i)}
              className={cx(
                'relative aspect-video w-28 shrink-0 cursor-pointer overflow-hidden rounded-sm border-2 transition-[border-color,opacity] duration-150 sm:w-32',
                i === index ? 'border-accent' : 'border-white/15 opacity-70 hover:opacity-100',
              )}
            >
              <TmdbImage path={item.backdropPath} alt="" size="w300" />
              <span className="absolute bottom-1 left-1.5 font-mono text-2xs font-medium text-white drop-shadow">
                {String(i + 1).padStart(2, '0')}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeHeroSkeleton() {
  return (
    <div role="status" aria-busy="true" className={cx('relative bg-raised', HERO_HEIGHT)}>
      <span className="sr-only">Loading featured titles</span>
      <div className="gutter flex h-full flex-col justify-end gap-4 pb-8 lg:pb-10">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-16 w-[min(36rem,80%)] sm:h-20" />
        <Skeleton className="h-12 w-72" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-[min(34rem,90%)]" />
          <Skeleton className="h-4 w-[min(28rem,75%)]" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-11 w-36" />
          <Skeleton className="h-11 w-28" />
        </div>
      </div>
    </div>
  );
}
