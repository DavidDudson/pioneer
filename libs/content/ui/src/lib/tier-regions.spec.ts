import { describe, expect, it } from 'vitest';

import { ContentBrowserTier } from './browser-state';
import { tierRegions } from './tier-regions';

describe(tierRegions, () => {
  it('shows the preview tier as the entry alone', () => {
    expect(tierRegions(ContentBrowserTier.Preview)).toStrictEqual({
      search: false,
      list: false,
      table: false,
      entry: true,
    });
  });

  it('gives the panel tier the search, the filter bar and a compact list that opens an entry', () => {
    expect(tierRegions(ContentBrowserTier.Panel)).toStrictEqual({
      search: true,
      list: true,
      table: false,
      entry: true,
    });
  });

  it('gives the page tier the table, and leaves the entry to its own route', () => {
    expect(tierRegions(ContentBrowserTier.Page)).toStrictEqual({
      search: true,
      list: true,
      table: true,
      entry: false,
    });
  });
});
