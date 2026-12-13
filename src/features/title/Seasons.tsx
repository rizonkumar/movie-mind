import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Section } from '@/components/ui/Section';
import { Select } from '@/components/ui/Select';
import { LoadingRegion, Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/States';
import { TmdbImage } from '@/components/ui/TmdbImage';
import { formatDate, formatRating, formatRuntime, yearOf } from '@/lib/tmdb/media';
import { tmdbQueries } from '@/lib/tmdb/queries';
import type { Season } from '@/lib/tmdb/types';

function EpisodeSkeleton() {
  return (
    <div className="flex gap-4 py-4">
      <Skeleton className="aspect-video w-32 shrink-0 rounded-sm sm:w-44" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-1/4" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  );
}

/** Season picker with that season's episodes. Specials are listed last. */
export function Seasons({ tvId, seasons }: { tvId: number; seasons: Season[] }) {
  const ordered = [...seasons].sort((a, b) => (a.season_number || 999) - (b.season_number || 999));
  const latestAired = [...ordered].reverse().find((s) => s.season_number > 0 && s.air_date && s.air_date <= new Date().toISOString());
  const [selected, setSelected] = useState(latestAired?.season_number ?? ordered[0]?.season_number ?? 1);
  const query = useQuery(tmdbQueries.season(tvId, selected));
  if (ordered.length === 0) return null;

  const options = ordered.map((s) => ({
    value: String(s.season_number),
    label: `${s.name}${s.air_date ? ` (${yearOf(s.air_date)})` : ''}`,
    hint: `${s.episode_count} ep`,
  }));

  return (
    <Section title="Episodes" actions={<Select label="Season" hideLabel value={String(selected)} options={options} onChange={(v) => setSelected(Number(v))} className="w-64 max-w-[60vw]" />}>
      {query.isPending ? (
        <LoadingRegion label="Loading episodes" className="divide-y divide-line">
          {Array.from({ length: 4 }, (_, i) => (
            <EpisodeSkeleton key={i} />
          ))}
        </LoadingRegion>
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : query.data.episodes.length === 0 ? (
        <p className="text-muted">No episodes listed for this season yet.</p>
      ) : (
        <ol className="divide-y divide-line">
          {query.data.episodes.map((ep) => (
            <li key={ep.id} className="flex gap-4 py-4">
              <div className="aspect-video w-32 shrink-0 overflow-hidden rounded-sm border border-line sm:w-44">
                <TmdbImage path={ep.still_path} alt={ep.name} size="w300" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  <span className="mr-2 font-mono text-sm text-faint tabular-nums">{String(ep.episode_number).padStart(2, '0')}</span>
                  {ep.name}
                </p>
                <p className="mt-0.5 font-mono text-xs text-faint tabular-nums">
                  {[formatDate(ep.air_date, 'short') ?? 'Date to be announced', formatRuntime(ep.runtime), formatRating(ep.vote_average) && `★ ${formatRating(ep.vote_average)}`]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {ep.overview && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{ep.overview}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}
