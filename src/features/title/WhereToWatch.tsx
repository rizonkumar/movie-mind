import { ArrowRight01Icon, Tv02Icon } from '@hugeicons/core-free-icons';
import { RegionChip } from '@/components/layout/RegionSelect';
import { Icon } from '@/components/ui/Icon';
import { TmdbImage } from '@/components/ui/TmdbImage';
import { regionName } from '@/lib/tmdb/media';
import type { Provider, RegionProviders } from '@/lib/tmdb/types';
import { useAppSelector } from '@/store';

const GROUPS: { key: keyof Omit<RegionProviders, 'link'>; label: string }[] = [
  { key: 'flatrate', label: 'Stream' },
  { key: 'free', label: 'Free' },
  { key: 'ads', label: 'With ads' },
  { key: 'rent', label: 'Rent' },
  { key: 'buy', label: 'Buy' },
];

function ProviderLogo({ provider, href }: { provider: Provider; href?: string }) {
  const logo = (
    <span className="block size-11 overflow-hidden rounded-sm border border-line">
      <TmdbImage path={provider.logo_path} alt={provider.provider_name} size="w92" />
    </span>
  );
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" title={provider.provider_name} className="rounded-sm">
      {logo}
    </a>
  ) : (
    <span title={provider.provider_name}>{logo}</span>
  );
}

/** Where a title can be streamed, rented or bought in the chosen region, from JustWatch data via TMDB. */
export function WhereToWatch({ providers }: { providers?: Record<string, RegionProviders> }) {
  const region = useAppSelector((s) => s.prefs.region);
  const here = providers?.[region];
  const groups = GROUPS.map((g) => ({ ...g, items: here?.[g.key] ?? [] })).filter((g) => g.items.length > 0);
  const elsewhere = Object.keys(providers ?? {}).length;

  return (
    <section aria-labelledby="watch-heading" className="flex flex-col gap-4 rounded-md border border-line bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="watch-heading" className="font-display text-xl font-bold tracking-tight whitespace-nowrap uppercase">
          Where to watch
        </h2>
        <RegionChip />
      </div>
      {groups.length === 0 ? (
        <div className="flex gap-3 text-sm text-muted">
          <Icon icon={Tv02Icon} className="mt-0.5 shrink-0 text-faint" />
          <p>
            Not available to stream, rent or buy in {regionName(region)}
            {elsewhere > 0 ? `. It is listed in ${elsewhere} other ${elsewhere === 1 ? 'region' : 'regions'}.` : ' yet.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {groups.map((group) => (
            <div key={group.key} className="flex flex-col gap-2">
              <p className="font-mono text-2xs tracking-[0.12em] text-faint uppercase">{group.label}</p>
              <div className="flex flex-wrap gap-2">
                {group.items.map((p) => (
                  <ProviderLogo key={p.provider_id} provider={p} href={here?.link} />
                ))}
              </div>
            </div>
          ))}
          {here?.link && (
            <a
              href={here.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-semibold text-accent-ink hover:text-ink"
            >
              All options on JustWatch
              <Icon icon={ArrowRight01Icon} size={16} />
            </a>
          )}
        </div>
      )}
    </section>
  );
}
