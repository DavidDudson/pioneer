import { ContentEntry } from '@pioneer/rules/rule-elements';
import { facetCounts, facetsFor, filterEntries } from '@pioneer/rules/sdk';
import type { ContentText, FacetCounts, FacetDefinition, SourceRef } from '@pioneer/rules/sdk';
import { facetLink } from '@pioneer/rules/ui';
import type { ValueOf } from '@pioneer/shared/kernel';
import * as z from 'zod';

import { CONTENT_KIND_KEYS } from './content-entry-examples';
import { CheckStatus, readJson } from './rules-check';
import type { JsonProblem } from './rules-check';

export const FiltersStatus = { Valid: CheckStatus.Valid, Problems: 'problems' } as const;

export type FiltersStatus = ValueOf<typeof FiltersStatus>;

/** An entry the filters keep: its name, its kind's message key and its sources (ADR-0005). */
interface KeptEntry {
  readonly name: ContentText;
  readonly kindKey: string;
  readonly sources: ReadonlyArray<SourceRef>;
}

export type FiltersCheck =
  | {
      readonly status: typeof FiltersStatus.Valid;
      readonly facets: ReadonlyArray<FacetDefinition>;
      readonly counts: ReadonlyArray<FacetCounts>;
      readonly kept: ReadonlyArray<KeptEntry>;
      readonly total: number;
      /** The filters as the link would hold them (`f`), in one canonical order, with what didn't read dropped. */
      readonly query: string;
    }
  | { readonly status: typeof FiltersStatus.Problems; readonly entries: JsonProblem };

const ENTRY_LIST = z.array(ContentEntry);

/**
 * Filter the entries (a JSON array of content entries) with the filters (the link's `f` text, `traits:fire~level:..5`): the facets
 * of the kinds in the list with each value's count, the entries kept, and the query written back canonically.
 */
export function checkFilters(entriesText: string, queryText: string): FiltersCheck {
  const read = readJson(ENTRY_LIST, entriesText);

  if (read.status !== CheckStatus.Valid) {
    return { status: FiltersStatus.Problems, entries: read };
  }

  const entries = read.value;
  const facets = facetsFor([...new Set(entries.map((entry) => entry.kind))]);
  const link = facetLink(facets);
  const state = link.fromText(queryText.trim());

  return {
    status: FiltersStatus.Valid,
    facets,
    counts: facetCounts(entries, facets, state),
    kept: filterEntries(entries, facets, state).map(({ name, kind, sources }) => ({
      name,
      kindKey: CONTENT_KIND_KEYS[kind],
      sources,
    })),
    total: entries.length,
    query: link.toText(state),
  };
}
