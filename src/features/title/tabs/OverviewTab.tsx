import { ArrowRight01Icon, Calendar03Icon } from '@hugeicons/core-free-icons';
import { Link } from 'react-router';
import { Icon } from '@/components/ui/Icon';
import { formatDate } from '@/lib/tmdb/media';
import type { EpisodeRef, MediaType, TitleDetail } from '@/lib/tmdb/types';
import { KeyCrew, TopCast } from '../Credits';
import { Facts } from '../Facts';
import { WhereToWatch } from '../WhereToWatch';

function SubHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="font-mono text-xs tracking-[0.14em] text-faint uppercase">{children}</h3>;
}

function EpisodeCard({ label, episode }: { label: string; episode: EpisodeRef }) {
  return (
    <div className="flex flex-1 flex-col gap-1 rounded-md border border-line bg-surface p-4">
      <p className="flex items-center gap-1.5 font-mono text-2xs tracking-[0.12em] text-accent-ink uppercase">
        <Icon icon={Calendar03Icon} size={14} />
        {label}
      </p>
      <p className="font-semibold">
        S{episode.season_number} · E{episode.episode_number} — {episode.name}
      </p>
      <p className="font-mono text-xs text-faint">{formatDate(episode.air_date) ?? 'Date to be announced'}</p>
    </div>
  );
}

export function OverviewTab({ detail, mediaType }: { detail: TitleDetail; mediaType: MediaType }) {
  const keywords = detail.keywords?.keywords ?? detail.keywords?.results ?? [];
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] xl:gap-16">
      <div className="flex min-w-0 flex-col gap-10">
        <section aria-labelledby="overview-heading" className="flex flex-col gap-5">
          <h2 id="overview-heading" className="sr-only">
            Overview
          </h2>
          <p className="max-w-[66ch] text-lg leading-relaxed text-ink/90 sm:text-[1.1875rem]">
            {detail.overview || 'TMDB has no overview for this title yet.'}
          </p>
          <KeyCrew detail={detail} mediaType={mediaType} />
        </section>

        {(detail.next_episode_to_air || detail.last_episode_to_air) && (
          <div className="flex flex-col gap-3 sm:flex-row">
            {detail.next_episode_to_air && <EpisodeCard label="Next episode" episode={detail.next_episode_to_air} />}
            {detail.last_episode_to_air && <EpisodeCard label="Latest episode" episode={detail.last_episode_to_air} />}
          </div>
        )}

        <section aria-label="Top billed cast" className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <SubHeading>Top billed</SubHeading>
            <Link to="?tab=cast" preventScrollReset className="inline-flex items-center gap-1 text-sm font-semibold text-accent-ink hover:text-ink">
              Full cast & crew
              <Icon icon={ArrowRight01Icon} size={16} />
            </Link>
          </div>
          <TopCast detail={detail} mediaType={mediaType} />
        </section>

        {keywords.length > 0 && (
          <section aria-label="Keywords" className="flex flex-col gap-3">
            <SubHeading>Keywords</SubHeading>
            <ul className="flex flex-wrap gap-1.5">
              {keywords.slice(0, 24).map((k) => (
                <li key={k.id}>
                  <Link
                    to={`/${mediaType === 'tv' ? 'tv' : 'movies'}?keywords=${k.id}`}
                    className="inline-flex h-7 items-center rounded-sm bg-raised px-2 text-sm text-muted transition-colors hover:bg-line hover:text-ink"
                  >
                    {k.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <aside className="flex flex-col gap-8">
        <WhereToWatch providers={detail['watch/providers']?.results} />
        <Facts detail={detail} mediaType={mediaType} />
      </aside>
    </div>
  );
}
