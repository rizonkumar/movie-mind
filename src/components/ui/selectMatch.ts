export interface SelectOption {
  value: string;
  label: string;
  /** Short secondary text on the right, such as a region code. */
  hint?: string;
}

/** Rank by how well an option matches: exact hint (a code like "US"), then label prefix, word start, substring. */
export function rankMatches(options: readonly SelectOption[], needle: string): SelectOption[] {
  const score = (o: SelectOption) => {
    const label = o.label.toLowerCase();
    if (o.hint?.toLowerCase() === needle) return 0;
    if (label.startsWith(needle)) return 1;
    if (label.includes(` ${needle}`)) return 2;
    if (label.includes(needle)) return 3;
    return -1;
  };
  return options
    .map((o) => ({ o, s: score(o) }))
    .filter((m) => m.s >= 0)
    .sort((a, b) => a.s - b.s)
    .map((m) => m.o);
}
