import { useEffect, useEffectEvent, useRef } from 'react';

interface Options {
  hasMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
}

/** Calls onLoadMore when the returned element nears the viewport. Replaces a scroll-listener library. */
export function useInfiniteSentinel<T extends Element>({ hasMore, loading, onLoadMore }: Options) {
  const ref = useRef<T>(null);
  const loadMore = useEffectEvent(onLoadMore);

  useEffect(() => {
    const node = ref.current;
    if (!node || !hasMore || loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) loadMore();
      },
      { rootMargin: '800px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading]);

  return ref;
}
