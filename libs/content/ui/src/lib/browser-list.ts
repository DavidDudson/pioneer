import type { EntryPreview } from '@pioneer/rules/ui';

import type { BrowseRow } from './browse-row';
import type { StoreLink } from './browse-source';

/** The list a tier shows: the rows to draw and how many entries the filters leave. */
export interface ContentBrowserList {
  /** The rows shown so far; `total` can be more. */
  readonly rows: ReadonlyArray<BrowseRow>;
  readonly total: number;
  /** There are more entries on the server than the rows loaded. */
  readonly hasMore: boolean;
  /** The next rows are on their way. */
  readonly loadingMore: boolean;
  /** Whether the list is what a search found, which changes what an empty list says. */
  readonly searching: boolean;
}

/** The picked entry once its bundle has loaded; `card` is `undefined` when no entry has the link. */
export interface ContentBrowserEntry {
  readonly card: EntryPreview | undefined;
  /** Where the entry's books are sold. */
  readonly stores: ReadonlyArray<StoreLink>;
  /** Whether the description is the source language's, for want of a translation in the viewer's content locale. */
  readonly untranslated: boolean;
}
