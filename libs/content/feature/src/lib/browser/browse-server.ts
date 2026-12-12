import { inject } from '@angular/core';
import type { Signal } from '@angular/core';
import { CONTENT_SCOPE, ContentLoader } from '@pioneer/rules/data-access';
import type { ContentFacetQuery, ContentListPage, ContentListQuery } from '@pioneer/rules/rule-elements';
import { SearchLimit, SearchOffset } from '@pioneer/rules/sdk';
import type { ContentKind, FacetDefinition, SearchText } from '@pioneer/rules/sdk';
import type { FilterCondition as WireCondition } from '@pioneer/shared/kernel';
import { CONTENT_LOCALE } from '@pioneer/shared/web';
import { injectInfiniteQuery, injectQuery, keepPreviousData } from '@tanstack/angular-query-experimental';
import type { CreateInfiniteQueryResult, CreateQueryResult, InfiniteData } from '@tanstack/angular-query-experimental';

import { hasValues } from './browse-fields';
import type { CountedValues } from './browse-fields';

/** How many entries one page of the list holds. */
const PAGE_SIZE = SearchLimit.parse(100);

/** A list is the server's to filter, and a re-seed changes it: a minute is long enough to reuse. */
const LIST_STALE_MS = 60_000;

/** What the server is asked to list or count: the kinds, the words and the filters, over the scope the page is in. */
export interface BrowseCriteria {
  readonly kinds: ReadonlyArray<ContentKind>;
  readonly query: SearchText | undefined;
  readonly filters: ReadonlyArray<WireCondition>;
}

/** What a field of the filter bar has asked for: the words typed in its option search and how many pages of values. */
export interface FieldAsk {
  readonly search: string;
  readonly pages: number;
}

/** The order of the list. */
export type ListOrder = Pick<ContentListQuery, 'direction' | 'sort'>;

/**
 * The pages of the entries the filters keep, as an infinite query in an injection context: the database filters,
 * orders and pages, and the next page is fetched on demand. Idle until `criteria` is given and the scope is ready.
 */
export function injectBrowseList(
  criteria: () => BrowseCriteria | undefined,
  order: () => ListOrder,
): CreateInfiniteQueryResult<InfiniteData<ContentListPage, number>> {
  const loader = inject(ContentLoader);
  const scope = inject(CONTENT_SCOPE);
  const locale = inject(CONTENT_LOCALE);

  return injectInfiniteQuery(() => {
    const wanted = criteria();
    const { homebrew, legacy, ready } = scope();
    const { sort, direction } = order();

    return {
      queryKey: ['content', 'list', locale(), wanted, sort, direction, homebrew.toSorted(), legacy],
      enabled: wanted !== undefined && ready,
      staleTime: LIST_STALE_MS,
      // The last pages stay on screen while a changed chip, search or sort loads its own.
      placeholderData: keepPreviousData,
      initialPageParam: 0,
      queryFn: async ({ pageParam }): Promise<ContentListPage> =>
        loader.list({
          kinds: [...(wanted?.kinds ?? [])],
          packs: [...homebrew],
          legacy,
          locale: locale(),
          query: wanted?.query,
          filters: [...(wanted?.filters ?? [])],
          sort,
          direction,
          limit: PAGE_SIZE,
          offset: SearchOffset.parse(pageParam),
        }),
      getNextPageParam: (_last, pages): number | undefined => {
        const loaded = pages.reduce((sum, page) => sum + page.entries.length, 0);
        const total = pages.at(-1)?.total ?? 0;

        return loaded < total ? loaded : undefined;
      },
    };
  });
}

/** The values of each set or flag facet with the entries the filters leave, by facet id. */
export type CountedFacets = ReadonlyMap<string, CountedValues>;

/**
 * The values of every set and flag facet of the list as the server counts them under the filters: each property's own
 * picks are left out of its counts, so choosing a value does not hide the others. A field that was searched or
 * scrolled has `ask`ed for words and more pages. The last answer stays while the next loads, so the editor does not blink.
 */
export function injectBrowseFacets(
  facets: Signal<ReadonlyArray<FacetDefinition>>,
  criteria: () => BrowseCriteria | undefined,
  ask: () => ReadonlyMap<string, FieldAsk>,
): CreateQueryResult<CountedFacets> {
  const loader = inject(ContentLoader);
  const scope = inject(CONTENT_SCOPE);
  const locale = inject(CONTENT_LOCALE);

  return injectQuery(() => {
    const wanted = criteria();
    const { homebrew, legacy, ready } = scope();
    const listed = facets().filter((facet) => hasValues(facet));
    const asked = ask();

    return {
      queryKey: [
        'content',
        'facets',
        locale(),
        wanted,
        listed.map(({ id }) => id),
        [...asked],
        homebrew.toSorted(),
        legacy,
      ],
      enabled: wanted !== undefined && ready,
      staleTime: LIST_STALE_MS,
      placeholderData: keepPreviousData,
      queryFn: async (): Promise<CountedFacets> => {
        const counted = await Promise.all(
          listed.map(async ({ id }): Promise<readonly [string, CountedValues]> => {
            const { search = '', pages = 1 } = asked.get(id) ?? {};

            const query: ContentFacetQuery = {
              property: id,
              kinds: [...(wanted?.kinds ?? [])],
              packs: [...homebrew],
              legacy,
              locale: locale(),
              query: wanted?.query,
              filters: [...(wanted?.filters ?? [])],
              search: search === '' ? undefined : search,
              page: pages,
            };

            return [id, await valuesThrough(loader, query)];
          }),
        );

        return new Map(counted);
      },
    };
  });
}

/** Pages 1 to `query.page` of a property's values, as one list. */
async function valuesThrough(loader: ContentLoader, query: ContentFacetQuery): Promise<CountedValues> {
  const pages = await Promise.all(
    Array.from({ length: query.page }, async (_unused, index) => loader.facets({ ...query, page: index + 1 })),
  );

  return { items: pages.flatMap(({ items }) => items), total: pages.at(-1)?.total ?? 0 };
}
