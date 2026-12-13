import { Link } from 'react-router';
import { TmdbImage } from '@/components/ui/TmdbImage';
import type { MediaType, TitleDetail } from '@/lib/tmdb/types';
import { castOf, characterOf, crewOf, jobsOf } from './creditHelpers';

const KEY_JOBS = ['Director', 'Screenplay', 'Writer', 'Novel', 'Story', 'Original Music Composer', 'Director of Photography', 'Characters'];

/** The people who made it: creators or key crew, grouped by name with all their jobs. */
export function KeyCrew({ detail, mediaType }: { detail: TitleDetail; mediaType: MediaType }) {
  const byPerson = new Map<number, { id: number; name: string; jobs: string[] }>();
  for (const creator of detail.created_by ?? []) {
    byPerson.set(creator.id, { id: creator.id, name: creator.name, jobs: ['Creator'] });
  }
  for (const member of crewOf(detail, mediaType)) {
    const relevant = jobsOf(member).filter((job) => KEY_JOBS.includes(job));
    if (relevant.length === 0) continue;
    const entry = byPerson.get(member.id) ?? { id: member.id, name: member.name, jobs: [] };
    entry.jobs = [...new Set([...entry.jobs, ...relevant])];
    byPerson.set(member.id, entry);
  }
  const people = [...byPerson.values()].slice(0, 6);
  if (people.length === 0) return null;

  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
      {people.map((p) => (
        <div key={p.id} className="min-w-0">
          <dt className="truncate font-mono text-2xs tracking-[0.12em] text-faint uppercase">{p.jobs.join(', ')}</dt>
          <dd>
            <Link to={`/person/${p.id}`} className="font-semibold hover:text-accent-ink">
              {p.name}
            </Link>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A compact top-billed list for the overview; the full cast lives in its own tab. */
export function TopCast({ detail, mediaType, limit = 6 }: { detail: TitleDetail; mediaType: MediaType; limit?: number }) {
  const cast = castOf(detail, mediaType).slice(0, limit);
  if (cast.length === 0) return null;
  return (
    <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {cast.map((member) => (
        <li key={member.id}>
          <Link to={`/person/${member.id}`} className="group flex items-center gap-3 rounded-sm">
            <span className="size-12 shrink-0 overflow-hidden rounded-full border border-line bg-raised">
              <TmdbImage path={member.profile_path} alt={member.name} size="w185" fallback="person" className="[&_span]:hidden [&_svg]:size-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-semibold group-hover:text-accent-ink">{member.name}</span>
              <span className="block truncate text-sm text-muted">{characterOf(member)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
