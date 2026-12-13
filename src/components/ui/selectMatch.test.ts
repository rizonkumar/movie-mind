import { describe, expect, it } from 'vitest';
import { rankMatches } from './selectMatch';

const regions = [
  { value: 'DZ', label: 'Algeria', hint: 'DZ' },
  { value: 'DE', label: 'Germany', hint: 'DE' },
  { value: 'NE', label: 'Niger', hint: 'NE' },
  { value: 'US', label: 'United States', hint: 'US' },
  { value: 'AU', label: 'Australia', hint: 'AU' },
];

describe('rankMatches', () => {
  it('puts label prefixes before substrings', () => {
    expect(rankMatches(regions, 'ger').map((o) => o.value)).toEqual(['DE', 'DZ', 'NE']);
  });

  it('puts an exact code first', () => {
    expect(rankMatches(regions, 'us')[0]?.value).toBe('US');
  });

  it('ranks word starts above inner substrings', () => {
    expect(rankMatches(regions, 'states').map((o) => o.value)).toEqual(['US']);
  });
});
