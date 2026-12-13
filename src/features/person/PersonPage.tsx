import { ArrowDown01Icon } from '@hugeicons/core-free-icons';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { NotFound } from '@/app/RouteError';
import { Lightbox } from '@/components/media/Lightbox';
import { MediaCard } from '@/components/media/MediaCard';
import { RailSection } from '@/components/media/Rail';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { Segmented } from '@/components/ui/Segmented';
import { ShareButton } from '@/components/ui/ShareButton';
import { Skeleton } from '@/components/ui/Skeleton';
import { Slate } from '@/components/ui/Slate';
import { ErrorState } from '@/components/ui/States';
import { TmdbImage } from '@/components/ui/TmdbImage';
import { TmdbError } from '@/lib/tmdb/client';
import { useDocumentTitle } from '@/lib/hooks/useDocumentTitle';
import { useRecordView } from '@/lib/hooks/useRecordView';
import { ageOn, formatDate, toSummary } from '@/lib/tmdb/media';
import { tmdbQueries } from '@/lib/tmdb/queries';
import type { PersonDetail } from '@/lib/tmdb/types';
import { buildFilmography, knownFor } from './filmography';

const BIO_PREVIEW = 600;

function Photos({ person }: { person: PersonDetail }) {
  const photos = person.images?.profiles ?? [];
  const [open, setOpen] = useState<number | null>(null);
  if (photos.length < 2) return null;
  return (
    <section aria-labelledby="photos-heading" className="gutter flex flex-col gap-4">
      <h2 id="photos-heading" className="font-display text-2xl font-bold tracking-tight uppercase sm:text-[1.75rem]">
        Photos <span className="font-mono text-base font-normal text-faint">{photos.length}</span>
      </h2>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8">
        {photos.slice(0, 16).map((photo, i) => (
          <li key={photo.file_path}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Open photo ${i + 1} of ${person.name}`}
              className="block aspect-[2/3] w-full cursor-pointer overflow-hidden rounded-md border border-line bg-raised transition-[border-color] hover:border-accent"
            >
              <TmdbImage path={photo.file_path} alt="" size="w185" fallback="person" />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox images={photos} index={open} onIndexChange={setOpen} label={`${person.name} photos`} />
    </section>
  );
}

function Biography({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false);
  const long = text.length > BIO_PREVIEW;
  const shown = expanded || !long ? text : `${text.slice(0, BIO_PREVIEW).replace(/\s+\S*$/, '')}…`;
  return (
    <div className="flex max-w-[68ch] flex-col items-start gap-3">
      {shown.split(/\n+/).map((para) => (
        <p key={para.slice(0, 40)} className="leading-relaxed text-ink/90">
          {para}
        </p>
      ))}
      {long && (
        <Button variant="ghost" size="sm" iconEnd={ArrowDown01Icon} aria-expanded={expanded} onClick={() => setExpanded((e) => !e)} className={expanded ? '[&_svg]:rotate-180' : undefined}>
          {expanded ? 'Show less' : 'Read full biography'}
        </Button>
      )}
    </div>
  );
}

function Filmography({ person }: { person: PersonDetail }) {
  const cast = buildFilmography(person.combined_credits?.cast ?? [], 'cast');
  const crew = buildFilmography(person.combined_credits?.crew ?? [], 'crew');
  const preferCrew = person.known_for_department !== 'Acting' && crew.length > 0;
  const [tab, setTab] = useState<'cast' | 'crew'>(preferCrew ? 'crew' : 'cast');
  const rows = tab === 'cast' ? cast : crew;
  if (cast.length + crew.length === 0) return null;

  return (
    <Section
      title="Filmography"
      actions={
        cast.length > 0 && crew.length > 0 ? (
          <Segmented
            label="Credit type"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'cast', label: `Acting ${cast.length}` },
              { value: 'crew', label: `Crew ${crew.length}` },
            ]}
          />
        ) : undefined
      }
    >
      <ol className="divide-y divide-line border-y border-line">
        {rows.map((row) => (
          <li key={row.key} className="grid grid-cols-[3.5rem_1fr] items-baseline gap-x-4 gap-y-0.5 py-3 sm:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,16rem)]">
            <span className="font-mono text-sm text-faint tabular-nums">{row.year ?? 'TBA'}</span>
            <Link to={`/${row.mediaType}/${row.id}`} className="min-w-0 font-semibold hover:text-accent-ink">
              {row.title}
              {row.mediaType === 'tv' && <span className="ml-2 font-mono text-2xs text-faint uppercase">Series</span>}
            </Link>
            <span className="col-start-2 truncate text-sm text-muted sm:col-start-3">{row.role}</span>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function PersonSkeleton() {
  return (
    <div role="status" aria-busy="true" className="gutter flex flex-col gap-10 pt-8">
      <span className="sr-only">Loading person</span>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
        <Skeleton className="aspect-[4/5] w-40 rounded-md sm:w-56" />
        <div className="flex flex-1 flex-col gap-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-14 w-[min(28rem,85%)]" />
          <Skeleton className="h-12 w-80 max-w-full" />
        </div>
      </div>
      <div className="flex max-w-[68ch] flex-col gap-2.5">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-4 w-full" />
        ))}
      </div>
    </div>
  );
}

export default function PersonPage() {
  const id = Number(useParams().id);
  const query = useQuery({ ...tmdbQueries.person(id), enabled: Number.isInteger(id) && id > 0 });
  const person = query.data;
  useDocumentTitle(person?.name);
  useRecordView(person ? { id: person.id, mediaType: 'person', title: person.name, imagePath: person.profile_path ?? null, year: null } : null);

  if (!Number.isInteger(id) || id <= 0) return <NotFound />;
  if (query.isPending) return <PersonSkeleton />;
  if (query.isError) {
    if (query.error instanceof TmdbError && query.error.kind === 'not-found') return <NotFound />;
    return (
      <div className="gutter">
        <ErrorState error={query.error} onRetry={() => void query.refetch()} size="page" />
      </div>
    );
  }
  if (!person) return null;

  const credits = [...(person.combined_credits?.cast ?? []), ...(person.combined_credits?.crew ?? [])];
  const best = knownFor(credits).map((c) => toSummary(c, c.media_type === 'tv' ? 'tv' : 'movie'));
  const age = person.birthday ? ageOn(person.birthday, person.deathday) : null;
  const ids = person.external_ids;
  const links = [
    ids?.imdb_id && { label: 'IMDb', href: `https://www.imdb.com/name/${ids.imdb_id}/` },
    ids?.instagram_id && { label: 'Instagram', href: `https://www.instagram.com/${ids.instagram_id}/` },
    ids?.twitter_id && { label: 'X', href: `https://x.com/${ids.twitter_id}` },
    { label: 'TMDB', href: `https://www.themoviedb.org/person/${person.id}` },
  ].filter((l): l is { label: string; href: string } => Boolean(l));

  return (
    <div className="flex flex-col gap-12 pt-8 sm:pt-10">
      <section className="gutter flex flex-col gap-6 sm:flex-row sm:items-end sm:gap-8" aria-label={person.name}>
        <div className="aspect-[4/5] w-40 shrink-0 overflow-hidden rounded-md border border-line-strong bg-raised sm:w-56">
          <TmdbImage path={person.profile_path} alt={person.name} size="h632" fallback="person" priority />
        </div>
        <div className="flex min-w-0 flex-col items-start gap-4">
          <p className="font-mono text-xs tracking-[0.16em] text-accent-ink uppercase">{person.known_for_department ?? 'Person'}</p>
          <h1 className="font-display text-[clamp(2.5rem,6.5vw,4.75rem)] leading-[0.88] font-extrabold tracking-[-0.01em] uppercase text-balance">
            {person.name}
          </h1>
          <Slate
            cells={[
              { label: 'Born', value: formatDate(person.birthday, 'short') },
              { label: person.deathday ? 'Died' : 'Age', value: person.deathday ? formatDate(person.deathday, 'short') : age },
              { label: 'Credits', value: credits.length || null },
            ]}
          />
          {person.place_of_birth && <p className="text-sm text-muted">From {person.place_of_birth}</p>}
          {person.also_known_as && person.also_known_as.length > 0 && (
            <p className="max-w-prose text-sm text-muted">
              <span className="font-mono text-2xs tracking-[0.12em] text-faint uppercase">Also known as </span>
              {person.also_known_as.slice(0, 4).join(' · ')}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {links.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-accent-ink underline-offset-4 hover:underline">
                {l.label} ↗
              </a>
            ))}
            <ShareButton title={person.name} />
          </div>
        </div>
      </section>

      {person.biography && (
        <section aria-labelledby="bio-heading" className="gutter flex flex-col gap-4">
          <h2 id="bio-heading" className="font-display text-2xl font-bold tracking-tight uppercase sm:text-[1.75rem]">
            Biography
          </h2>
          <Biography text={person.biography} />
        </section>
      )}

      {best.length > 0 && (
        <RailSection title="Known for">
            {best.map((item) => (
              <MediaCard key={`${item.mediaType}-${item.id}`} item={item} showType />
            ))}
        </RailSection>
      )}

      <Photos person={person} />

      <div className="gutter">
        <Filmography person={person} />
      </div>
    </div>
  );
}
