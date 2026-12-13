import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

/**
 * Filters live in the URL so a filtered view can be shared, bookmarked and restored with Back.
 * Values equal to their default are left out to keep URLs short.
 */
export function useUrlState<T extends Record<string, string>>(defaults: T) {
  const [params, setParams] = useSearchParams();

  const values = Object.fromEntries(
    Object.entries(defaults).map(([key, fallback]) => [key, params.get(key) ?? fallback]),
  ) as T;

  const update = useCallback(
    (patch: Partial<T>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined || value === '' || value === defaults[key]) next.delete(key);
            else next.set(key, value);
          }
          return next;
        },
        { replace: true, preventScrollReset: true },
      );
    },
    // defaults is a module-level constant at every call site
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setParams],
  );

  const reset = useCallback(() => update(defaults), [update, defaults]);
  const changed = Object.entries(defaults).filter(([key, fallback]) => values[key] !== fallback).length;

  return { values, update, reset, changed };
}

/** "28,12" <-> [28, 12] for multi-select filters stored in one param. */
export const parseIds = (value: string): number[] =>
  value
    .split(',')
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);

export const toggleId = (value: string, id: number): string => {
  const ids = parseIds(value);
  return (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]).join(',');
};
