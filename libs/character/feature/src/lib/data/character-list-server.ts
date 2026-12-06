import { inject } from '@angular/core';
import { CharacterContract, CharacterFilterProperty, FIRST_PAGE, PageNumber } from '@pioneer/character/domain';
import type { CharacterFacetQuery, CharacterPage } from '@pioneer/character/domain';
import type { FacetPage, FilterCondition } from '@pioneer/shared/kernel';
import { ApiClient } from '@pioneer/shared/web';
import { injectInfiniteQuery, injectQuery, keepPreviousData } from '@tanstack/angular-query-experimental';
import type { CreateInfiniteQueryResult, CreateQueryResult, InfiniteData } from '@tanstack/angular-query-experimental';

import type { CharacterOrder } from './character-list-sort';
import { characterKeys } from './character-query-keys';

/** The properties whose values the filter bar offers, each counted by the server. The others take typed bounds. */
const COUNTED_PROPERTIES = [CharacterFilterProperty.enum.class, CharacterFilterProperty.enum.ancestry] as const;

/** The first page as the plain number a query's page parameter is (the brand is put back for the request). */
const FIRST_PAGE_PARAM: number = FIRST_PAGE;

/** What the server is asked to list and count: the conditions, as the wire has them, and the order of the list. */
export interface CharacterCriteria extends CharacterOrder {
  readonly filters: ReadonlyArray<FilterCondition>;
}

/** How many pages of values a field of the filter bar has asked for, by property id. */
export type FieldPages = ReadonlyMap<string, number>;

/** The values of each counted property with the characters the other filters leave, by property id. */
export type CountedFacets = ReadonlyMap<string, FacetPage>;

/**
 * The pages of the player's characters the filters keep, as an infinite query in an injection context: the database
 * filters and pages, and the next page is fetched on demand. A query of its own rather than the store's, so a sheet,
 * which has no use for the list, does not fetch it. Each criteria is its own entry under `characterKeys.list`, so edits
 * to a character mark every page stale; the pages on screen stay until the next criteria loads.
 */
export function injectCharacterList(
  criteria: () => CharacterCriteria,
): CreateInfiniteQueryResult<InfiniteData<CharacterPage, number>> {
  const api = inject(ApiClient);

  return injectInfiniteQuery(() => {
    const wanted = criteria();

    return {
      queryKey: [...characterKeys.list(), 'pages', wanted],
      initialPageParam: FIRST_PAGE_PARAM,
      placeholderData: keepPreviousData,
      queryFn: async ({ pageParam }): Promise<CharacterPage> =>
        api.call(CharacterContract.list, {
          params: {},
          query: {
            sort: wanted.sort,
            direction: wanted.direction,
            page: PageNumber.parse(pageParam),
            filters: [...wanted.filters],
          },
          body: undefined,
        }),
      getNextPageParam: (last): number | undefined =>
        last.page * last.pageSize < last.total ? last.page + 1 : undefined,
    };
  });
}

/** What one property's values are asked for: under which conditions, and how many pages of them. */
interface CharacterFacetAsk {
  readonly property: CharacterFacetQuery['property'];
  readonly filters: ReadonlyArray<FilterCondition>;
  readonly pages: number;
}

/** Pages 1 to `pages` of one property's values, as one page. */
async function valuesThrough(api: ApiClient, ask: CharacterFacetAsk): Promise<FacetPage> {
  const { property, filters, pages } = ask;

  const fetched = await Promise.all(
    Array.from({ length: pages }, async (_unused, index) =>
      api.call(CharacterContract.facets, {
        params: {},
        query: { property, filters: [...filters], page: index + 1 },
        body: undefined,
      }),
    ),
  );

  const [first] = fetched;

  return {
    items: fetched.flatMap(({ items }) => items),
    total: fetched.at(-1)?.total ?? 0,
    page: 1,
    pageSize: first?.pageSize ?? 1,
  };
}

/**
 * The values of the class and the ancestry as the server counts them under the other filters, so choosing a value does
 * not hide the others. A field that was scrolled has asked for more `pages`. The last answer stays while the next
 * loads, so the editor does not blink.
 */
export function injectCharacterFacets(
  criteria: () => CharacterCriteria,
  pages: () => FieldPages,
): CreateQueryResult<CountedFacets> {
  const api = inject(ApiClient);

  return injectQuery(() => {
    const wanted = criteria();
    const asked = pages();

    return {
      queryKey: [...characterKeys.all, 'facets', wanted.filters, [...asked]],
      placeholderData: keepPreviousData,
      queryFn: async (): Promise<CountedFacets> => {
        const counted = await Promise.all(
          COUNTED_PROPERTIES.map(async (property): Promise<readonly [string, FacetPage]> => [
            property,
            await valuesThrough(api, { property, filters: wanted.filters, pages: asked.get(property) ?? 1 }),
          ]),
        );

        return new Map(counted);
      },
    };
  });
}
