import { formatDate, formatMoney, languageName, pluralize, regionName, titleOf } from '@/lib/tmdb/media';
import type { MediaType, TitleDetail } from '@/lib/tmdb/types';
import { useAppSelector } from '@/store';

const RELEASE_TYPES: Record<number, string> = {
  1: 'Premiere',
  2: 'Limited release',
  3: 'In cinemas',
  4: 'Digital',
  5: 'Physical',
  6: 'On TV',
};

type Row = [label: string, value: string | null | undefined];

/** Release dates in the chosen region by type (cinema, digital, …), falling back to the US. */
function releaseRows(detail: TitleDetail, region: string): Row[] {
  const results = detail.release_dates?.results ?? [];
  const local = results.find((r) => r.iso_3166_1 === region) ?? results.find((r) => r.iso_3166_1 === 'US');
  if (!local) return [];
  const where = local.iso_3166_1 === region ? '' : ` (${local.iso_3166_1})`;
  const byType = new Map<number, string>();
  for (const r of [...local.release_dates].sort((a, b) => a.release_date.localeCompare(b.release_date))) {
    if (!byType.has(r.type)) byType.set(r.type, r.release_date.slice(0, 10));
  }
  return [...byType.entries()].sort((a, b) => a[0] - b[0]).map(([type, date]) => [`${RELEASE_TYPES[type] ?? 'Release'}${where}`, formatDate(date)]);
}

/** The ledger: plain facts in a two-column list, empty rows dropped. */
export function Facts({ detail, mediaType }: { detail: TitleDetail; mediaType: MediaType }) {
  const region = useAppSelector((s) => s.prefs.region);
  const isTv = mediaType === 'tv';
  const original = detail.original_title ?? detail.original_name;
  const rows: Row[] = [
    ['Status', [detail.status, isTv && detail.in_production ? 'in production' : null].filter(Boolean).join(', ')],
    ['Format', isTv ? detail.type : null],
    ['Original title', original && original !== titleOf(detail) ? original : null],
    [isTv ? 'First aired' : 'Released', formatDate(detail.release_date || detail.first_air_date)],
    ...(isTv ? [] : releaseRows(detail, region)),
    ['Last aired', isTv ? formatDate(detail.last_air_date) : null],
    ['Episodes', isTv && detail.number_of_episodes ? pluralize(detail.number_of_episodes, 'episode') : null],
    ['Language', languageName(detail.original_language)],
    ['Spoken', detail.spoken_languages?.map((l) => l.english_name).join(', ')],
    ['Country', (detail.origin_country ?? detail.production_countries?.map((c) => c.iso_3166_1) ?? []).map(regionName).join(', ')],
    ['Budget', formatMoney(detail.budget)],
    ['Box office', formatMoney(detail.revenue)],
    ['Network', detail.networks?.map((n) => n.name).join(', ')],
    ['Studios', detail.production_companies?.slice(0, 4).map((c) => c.name).join(', ')],
  ];
  const visible = rows.filter(([, value]) => value);
  const ids = detail.external_ids;
  const links = [
    ids?.imdb_id && { label: 'IMDb', href: `https://www.imdb.com/title/${ids.imdb_id}/` },
    ids?.wikidata_id && { label: 'Wikidata', href: `https://www.wikidata.org/wiki/${ids.wikidata_id}` },
    ids?.instagram_id && { label: 'Instagram', href: `https://www.instagram.com/${ids.instagram_id}/` },
    ids?.twitter_id && { label: 'X', href: `https://x.com/${ids.twitter_id}` },
    ids?.facebook_id && { label: 'Facebook', href: `https://www.facebook.com/${ids.facebook_id}` },
    detail.homepage && { label: 'Official site', href: detail.homepage },
    { label: 'TMDB', href: `https://www.themoviedb.org/${mediaType}/${detail.id}` },
  ].filter((l): l is { label: string; href: string } => Boolean(l));

  return (
    <section aria-labelledby="facts-heading" className="flex flex-col gap-3">
      <h2 id="facts-heading" className="font-display text-xl font-bold tracking-tight uppercase">
        Facts
      </h2>
      <dl className="divide-y divide-line border-y border-line">
        {visible.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2.5 text-sm">
            <dt className="font-mono text-2xs leading-5 tracking-[0.1em] text-faint uppercase">{label}</dt>
            <dd className="min-w-0 font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {links.map((l) => (
          <li key={l.label}>
            <a href={l.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent-ink underline-offset-4 hover:underline">
              {l.label} ↗
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
