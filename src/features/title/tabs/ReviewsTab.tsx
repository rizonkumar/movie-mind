import { Comment01Icon, StarIcon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { EmptyState } from '@/components/ui/States';
import { formatDate } from '@/lib/tmdb/media';
import type { Review } from '@/lib/tmdb/types';

const PREVIEW = 520;

/** TMDB reviews are Markdown-ish; show them as plain paragraphs without the markup noise. */
function plain(text: string): string {
  return text.replace(/[*_#>]/g, '').replace(/\r/g, '');
}

function ReviewCard({ review }: { review: Review }) {
  const [open, setOpen] = useState(false);
  const text = plain(review.content);
  const long = text.length > PREVIEW;
  const shown = open || !long ? text : `${text.slice(0, PREVIEW).replace(/\s+\S*$/, '')}…`;
  const rating = review.author_details?.rating;
  return (
    <article className="flex flex-col gap-3 border-t border-line py-6 first:border-t-0 first:pt-0">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="grid size-9 place-items-center rounded-full bg-raised font-display text-lg font-bold uppercase">{review.author.slice(0, 1)}</span>
        <span className="font-semibold">{review.author}</span>
        {rating ? (
          <span className="inline-flex items-center gap-1 rounded-sm border border-line px-1.5 py-0.5 font-mono text-xs tabular-nums">
            <Icon icon={StarIcon} size={12} className="text-accent-ink" />
            {rating}/10
          </span>
        ) : null}
        <span className="font-mono text-xs text-faint">{formatDate(review.created_at.slice(0, 10), 'short')}</span>
      </header>
      <div className="flex max-w-[70ch] flex-col gap-3 leading-relaxed text-ink/90">
        {shown.split(/\n{2,}/).map((para, i) => (
          <p key={`${review.id}-${i}`}>{para}</p>
        ))}
      </div>
      <div className="flex gap-2">
        {long && (
          <Button variant="ghost" size="sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            {open ? 'Show less' : 'Read full review'}
          </Button>
        )}
        {review.url && (
          <a href={review.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center px-2 text-sm font-semibold text-accent-ink hover:text-ink">
            On TMDB ↗
          </a>
        )}
      </div>
    </article>
  );
}

export function ReviewsTab({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) {
    return <EmptyState icon={Comment01Icon} title="No reviews yet">Nobody has reviewed this on TMDB so far.</EmptyState>;
  }
  return (
    <div className="flex flex-col">
      {reviews.map((r) => (
        <ReviewCard key={r.id} review={r} />
      ))}
    </div>
  );
}
