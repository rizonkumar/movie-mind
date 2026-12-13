import { useSearchParams } from 'react-router';

export interface TabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export const TAB_PARAM = 'tab';

/** The active tab from ?tab=, falling back to the first tab for unknown values. */
export function useActiveTab<T extends string>(tabs: readonly TabItem<T>[]): T {
  const [params] = useSearchParams();
  const value = params.get(TAB_PARAM);
  return (tabs.find((t) => t.id === value) ?? tabs[0])!.id;
}
