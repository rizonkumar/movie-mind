import { ArrowLeft01Icon, PlayIcon } from '@hugeicons/core-free-icons';
import { Link, useNavigate } from 'react-router';
import { LibraryActions } from '@/components/media/LibraryActions';
import { usePlayTrailer } from '@/components/media/trailer';
import { Button } from '@/components/ui/Button';
import { ShareButton } from '@/components/ui/ShareButton';
import { Skeleton } from '@/components/ui/Skeleton';
import { Slate } from '@/components/ui/Slate';
import { TmdbImage } from '@/components/ui/TmdbImage';
import { toLibraryItem } from '@/lib/library';
import { certificationOf, formatRating, formatRuntime, pickTrailer, runtimeOf, titleOf, yearOf } from '@/lib/tmdb/media';
import type { MediaType, TitleDetail } from '@/lib/tmdb/types';
import { useAppSelector } from '@/store';

const BACKDROP = 'h-[clamp(16rem,40vw,30rem)]';

function BackButton() {
  const navigate = useNavigate();
  const canGoBack = typeof window !== 'undefined' && window.history.state?.idx > 0;
  return (
    <Button variant="onImage" size="sm" icon={ArrowLeft01Icon} onClick={() => (canGoBack ? navigate(-1) : navigate('/'))}>
      Back
    </Button>
  );
}

/** The quickest answer to "can I watch it tonight": up to five streaming logos for the region, in the hero. */
function StreamingStrip({ detail }: { detail: TitleDetail }) {
  const region = useAppSelector((s) => s.prefs.region);
  const here = detail['watch/providers']?.results?.[region];
  const stream = [...(here?.flatrate ?? []), ...(here?.free ?? []), ...(here?.ads ?? [])];
  if (stream.length === 0) return null;
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-2xs tracking-[0.12em] text-faint uppercase">Streaming on</span>
      <ul className="flex gap-1.5">
        {stream.slice(0, 5).map((p) => (
          <li key={p.provider_id} title={p.provider_name} className="size-8 overflow-hidden rounded-sm border border-line">
            <TmdbImage path={p.logo_path} alt={p.provider_name} size="w92" />
          </li>
        ))}
      </ul>
      {stream.length > 5 && <span className="font-mono text-xs text-faint">+{stream.length - 5}</span>}
    </div>
  );
}

export function TitleHero({ detail, mediaType }: { detail: TitleDetail; mediaType: MediaType }) {
  const region = useAppSelector((s) => s.prefs.region);
  const playTrailer = usePlayTrailer();
  const title = titleOf(detail);
  const trailer = pickTrailer(detail.videos?.results);
  const isTv = mediaType === 'tv';

  return (
    <section aria-label={title}>
      <div className={`relative overflow-hidden bg-raised ${BACKDROP}`}>
        {detail.backdrop_path && (
          <>
            <TmdbImage path={detail.backdrop_path} alt="" size="w1280" srcSetSizes={['w780', 'w1280']} sizes="100vw" priority className="object-[center_20%]" />
            <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-canvas via-canvas/25 to-black/40" />
          </>
        )}
        <div className="gutter absolute inset-x-0 top-4">
          <BackButton />
        </div>
      </div>

      <div className="gutter relative -mt-20 grid grid-cols-[6.5rem_minmax(0,1fr)] items-end gap-x-4 gap-y-5 sm:-mt-32 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-6 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-x-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-md border border-line-strong bg-raised shadow-pop md:row-span-2 md:self-end">
          <div className="aspect-[2/3]">
            <TmdbImage path={detail.poster_path} alt={`${title} poster`} size="w342" srcSetSizes={['w342', 'w500']} sizes="240px" priority />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2 md:self-end">
            <p className="font-mono text-2xs tracking-[0.14em] text-accent-ink uppercase sm:text-xs">
              {isTv ? 'Series' : 'Film'}
              {detail.genres?.length ? ' · ' : ''}
              {detail.genres?.map((g, i) => (
                <span key={g.id}>
                  {i > 0 && ', '}
                  <Link to={`/${isTv ? 'tv' : 'movies'}?genres=${g.id}`} className="hover:text-ink hover:underline">
                    {g.name}
                  </Link>
                </span>
              ))}
            </p>
            <h1 className="font-display text-[clamp(2rem,6.5vw,5rem)] leading-[0.88] font-extrabold tracking-[-0.01em] uppercase text-balance">
              {title}
            </h1>
            {detail.tagline && <p className="hidden text-lg text-muted italic sm:block">{detail.tagline}</p>}
        </div>

        <div className="col-span-2 flex min-w-0 flex-col items-start gap-5 pb-1 md:col-span-1 md:col-start-2">
          {detail.tagline && <p className="-mt-2 text-muted italic sm:hidden">{detail.tagline}</p>}

          <Slate
            cells={[
              { label: 'Year', value: yearOf(detail.release_date || detail.first_air_date) },
              { label: isTv ? 'Episode' : 'Runtime', value: formatRuntime(runtimeOf(detail)) },
              { label: 'Seasons', value: isTv ? detail.number_of_seasons : null },
              { label: 'Rating', value: formatRating(detail.vote_count ? detail.vote_average : null) },
              { label: 'Votes', value: detail.vote_count ? detail.vote_count.toLocaleString('en-US') : null },
              { label: 'Cert', value: certificationOf(detail, region) },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            {trailer && (
              <Button variant="primary" icon={PlayIcon} onClick={() => playTrailer(mediaType, detail.id)}>
                Play trailer
              </Button>
            )}
            <LibraryActions item={toLibraryItem(detail, mediaType)} />
            <ShareButton title={title} />
          </div>
          <StreamingStrip detail={detail} />
        </div>
      </div>
    </section>
  );
}

export function TitlePageSkeleton() {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-8">
      <span className="sr-only">Loading title</span>
      <div>
        <div className={`skeleton rounded-none ${BACKDROP}`} />
        <div className="gutter relative -mt-20 grid grid-cols-[6.5rem_minmax(0,1fr)] items-end gap-x-4 gap-y-5 sm:-mt-32 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-6 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-x-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <Skeleton className="aspect-[2/3] w-full rounded-md" />
          <div className="flex flex-col gap-4">
            <Skeleton className="h-3 w-48" />
            <Skeleton className="h-16 w-[min(34rem,85%)]" />
            <Skeleton className="h-12 w-96 max-w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-11 w-36" />
              <Skeleton className="h-11 w-32" />
              <Skeleton className="h-11 w-36" />
            </div>
          </div>
        </div>
      </div>
      <div className="gutter flex gap-6 border-b border-line pb-3">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-5 w-20" />
        ))}
      </div>
      <div className="gutter grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
          <Skeleton className="h-5 w-2/3" />
        </div>
        <Skeleton className="h-64 w-full rounded-md" />
      </div>
    </div>
  );
}
