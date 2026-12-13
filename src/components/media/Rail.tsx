import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons';
import { Children, isValidElement, useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { cx } from '@/lib/cx';

export const RAIL_ITEM = 'w-[42vw] max-w-[11.5rem] sm:w-[11rem] lg:w-[11.5rem]';

interface Edges {
  start: boolean;
  end: boolean;
}

/** Tracks whether a scroller is at either end and pages it by most of its width. */
function useRailScroll(deps: unknown) {
  const ref = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState<Edges>({ start: true, end: true });

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () =>
      setEdges({
        start: node.scrollLeft <= 4,
        end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 4,
      });
    update();
    node.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => {
      node.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [deps]);

  const page = useCallback((direction: 1 | -1) => {
    const node = ref.current;
    if (node) node.scrollBy({ left: direction * node.clientWidth * 0.85, behavior: 'smooth' });
  }, []);

  return { ref, edges, page };
}

interface RailListProps {
  label: string;
  children: ReactNode;
  itemClass?: string;
  listRef?: RefObject<HTMLUListElement | null>;
}

/**
 * The scroller itself: bleeds to the page edge but starts and ends on the page gutter,
 * with snap points so cards stay whole. Keys come from each child.
 */
export function Rail({ label, children, itemClass = RAIL_ITEM, listRef }: RailListProps) {
  return (
    <ul
      ref={listRef}
      aria-label={label}
      className="no-scrollbar gutter flex snap-x snap-mandatory scroll-px-(--gutter) gap-3 overflow-x-auto overscroll-x-contain pb-2 sm:gap-4"
    >
      {Children.map(children, (child) =>
        isValidElement(child) ? (
          <li key={child.key} className={cx('shrink-0 snap-start', itemClass)}>
            {child}
          </li>
        ) : null,
      )}
    </ul>
  );
}

function RailControls({ label, edges, page }: { label: string; edges: Edges; page: (d: 1 | -1) => void }) {
  if (edges.start && edges.end) return null;
  return (
    <div className="hidden gap-1 [@media(pointer:fine)]:flex">
      <Button variant="secondary" size="iconSm" icon={ArrowLeft01Icon} aria-label={`Scroll ${label} back`} disabled={edges.start} onClick={() => page(-1)} />
      <Button variant="secondary" size="iconSm" icon={ArrowRight01Icon} aria-label={`Scroll ${label} forward`} disabled={edges.end} onClick={() => page(1)} />
    </div>
  );
}

interface RailSectionProps {
  title: string;
  note?: ReactNode;
  seeAll?: string;
  actions?: ReactNode;
  itemClass?: string;
  /** Replaces the rail (a loading, error or empty state) while keeping the header. */
  fallback?: ReactNode;
  children?: ReactNode;
}

/** A titled row with previous/next controls in its header, so arrows never sit on top of posters. */
export function RailSection({ title, note, seeAll, actions, itemClass, fallback, children }: RailSectionProps) {
  const { ref, edges, page } = useRailScroll(fallback ? -1 : Children.count(children));
  return (
    <Section
      title={title}
      note={note}
      seeAll={seeAll}
      padHeader
      actions={actions}
      trailing={!fallback && <RailControls label={title} edges={edges} page={page} />}
    >
      {fallback ?? (
        <Rail label={title} itemClass={itemClass} listRef={ref}>
          {children}
        </Rail>
      )}
    </Section>
  );
}
