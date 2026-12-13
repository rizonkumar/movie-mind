import { UserGroupIcon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import { Link } from 'react-router';
import { PersonCard } from '@/components/media/PersonCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';
import { pluralize } from '@/lib/tmdb/media';
import type { MediaType, TitleDetail } from '@/lib/tmdb/types';
import { castOf, characterOf, crewByDepartment, crewOf } from '../creditHelpers';

const PEOPLE_GRID = 'grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 2xl:grid-cols-8';
const FIRST_SHOWN = 24;

export function CastCrewTab({ detail, mediaType }: { detail: TitleDetail; mediaType: MediaType }) {
  const cast = castOf(detail, mediaType);
  const departments = crewByDepartment(crewOf(detail, mediaType));
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? cast : cast.slice(0, FIRST_SHOWN);

  if (cast.length === 0 && departments.length === 0) {
    return <EmptyState icon={UserGroupIcon} title="No credits yet">TMDB has no cast or crew listed for this title.</EmptyState>;
  }

  return (
    <div className="flex flex-col gap-12">
      {cast.length > 0 && (
        <section aria-labelledby="cast-heading" className="flex flex-col gap-5">
          <h2 id="cast-heading" className="font-display text-2xl font-bold tracking-tight uppercase sm:text-[1.75rem]">
            Cast <span className="font-mono text-base font-normal text-faint">{cast.length}</span>
          </h2>
          <ul className={PEOPLE_GRID}>
            {shown.map((m) => (
              <li key={m.id}>
                <PersonCard id={m.id} name={m.name} profilePath={m.profile_path ?? null} caption={characterOf(m)} />
              </li>
            ))}
          </ul>
          {cast.length > FIRST_SHOWN && (
            <Button className="self-start" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
              {showAll ? 'Show fewer' : `Show all ${pluralize(cast.length, 'cast member')}`}
            </Button>
          )}
        </section>
      )}

      {departments.length > 0 && (
        <section aria-labelledby="crew-heading" className="flex flex-col gap-5">
          <h2 id="crew-heading" className="font-display text-2xl font-bold tracking-tight uppercase sm:text-[1.75rem]">
            Crew
          </h2>
          <div className="columns-1 gap-10 sm:columns-2 xl:columns-3">
            {departments.map((dept) => (
              <div key={dept.name} className="mb-8 break-inside-avoid">
                <h3 className="mb-2 border-b border-line pb-2 font-mono text-xs tracking-[0.12em] text-accent-ink uppercase">
                  {dept.name} <span className="text-faint">{dept.people.length}</span>
                </h3>
                <ul className="flex flex-col gap-1.5">
                  {dept.people.map((p) => (
                    <li key={p.id} className="flex items-baseline justify-between gap-3 text-sm">
                      <Link to={`/person/${p.id}`} className="font-semibold hover:text-accent-ink">
                        {p.name}
                      </Link>
                      <span className="truncate text-right text-muted">{p.jobs.join(', ')}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
