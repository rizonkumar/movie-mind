import { ArrowDown01Icon, Location01Icon } from '@hugeicons/core-free-icons';
import { useQuery } from '@tanstack/react-query';
import { Icon } from '@/components/ui/Icon';
import { Listbox, Select } from '@/components/ui/Select';
import { cx } from '@/lib/cx';
import { regionName } from '@/lib/tmdb/media';
import { tmdbQueries } from '@/lib/tmdb/queries';
import { useAppDispatch, useAppSelector } from '@/store';
import { prefsActions } from '@/store/prefsSlice';

function useRegion() {
  const region = useAppSelector((s) => s.prefs.region);
  const dispatch = useAppDispatch();
  const regions = useQuery(tmdbQueries.regions());
  const options = regions.data?.map((r) => ({ value: r.code, label: r.name, hint: r.code })) ?? [
    { value: region, label: regionName(region), hint: region },
  ];
  const setRegion = (code: string) => dispatch(prefsActions.setRegion(code));
  return { region, options, setRegion };
}

/** Full-width labelled select, for panels such as where-to-watch. */
export function RegionSelect({ hideLabel, className }: { hideLabel?: boolean; className?: string }) {
  const { region, options, setRegion } = useRegion();
  return <Select label="Region" hideLabel={hideLabel} className={className} value={region} options={options} onChange={setRegion} />;
}

/** Compact pin-and-code chip that opens the searchable region list. */
export function RegionChip({ className, compact }: { className?: string; compact?: boolean }) {
  const { region, options, setRegion } = useRegion();
  return (
    <Listbox
      label={`Region, ${regionName(region)}`}
      value={region}
      options={options}
      onChange={setRegion}
      title={`Region: ${regionName(region)}`}
      className={cx(
        'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-sm border border-line-strong text-sm font-semibold text-ink',
        compact ? 'w-10 justify-center px-0 text-xs' : 'px-2.5',
        'transition-colors hover:border-ink/40 aria-expanded:border-accent',
        className,
      )}
    >
      {!compact && <Icon icon={Location01Icon} size={16} className="text-accent-ink" />}
      <span className="font-mono">{region}</span>
      {!compact && <Icon icon={ArrowDown01Icon} size={14} className="text-faint" />}
    </Listbox>
  );
}
