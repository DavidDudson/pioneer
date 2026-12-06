import { inject } from '@angular/core';
import { CONTENT_SCOPE, ContentLoader } from '@pioneer/rules/data-access';
import { SearchLimit, SearchOffset, SearchText } from '@pioneer/rules/sdk';
import type { ContentId, ContentSearchQuery } from '@pioneer/rules/sdk';
import { CONTENT_LOCALE } from '@pioneer/shared/web';
import { injectQuery } from '@tanstack/angular-query-experimental';
import type { CreateQueryResult } from '@tanstack/angular-query-experimental';

import type { BrowseKind } from './browse-kinds';
import { firstQueryText } from './query-text';
import type { QueryText } from './query-text';

/** The most matches the browser asks for: the server's largest page. */
const MATCHES_MAX = SearchLimit.parse(200);
const FIRST_PAGE = SearchOffset.parse(0);

/** Search results are ranked, not cached for good: a re-seed changes them, and a minute is long enough to reuse. */
const SEARCH_STALE_MS = 60_000;

/** What is searched for: the words and the kinds they are searched among. */
export interface BrowseSearch {
  readonly words: SearchText;
  readonly kinds: ReadonlyArray<BrowseKind>;
}

/** The words a link holds, or undefined when it has none or only blanks. */
export function searchFromQuery(text: QueryText): SearchText | undefined {
  const parsed = SearchText.safeParse(firstQueryText(text));

  return parsed.success ? parsed.data : undefined;
}

/**
 * The ids of the official entries of the kinds that match `search`, best first, as a query in an injection context.
 * Idle while there is nothing to search for. The server does the matching, so unlike the lists it needs a connection.
 */
export function injectBrowseSearch(
  search: () => BrowseSearch | undefined,
): CreateQueryResult<ReadonlyArray<ContentId>> {
  const loader = inject(ContentLoader);
  const scope = inject(CONTENT_SCOPE);
  const locale = inject(CONTENT_LOCALE);

  return injectQuery(() => {
    const wanted = search();
    const { homebrew, legacy, ready } = scope();

    return {
      queryKey: ['content', 'search', locale(), wanted?.words, wanted?.kinds.toSorted(), homebrew.toSorted(), legacy],
      enabled: wanted !== undefined && ready,
      staleTime: SEARCH_STALE_MS,
      queryFn: async (): Promise<ReadonlyArray<ContentId>> => {
        if (wanted === undefined) {
          return [];
        }

        const query: ContentSearchQuery = {
          query: wanted.words,
          locale: locale(),
          kinds: [...wanted.kinds],
          packs: [...homebrew],
          legacy,
          limit: MATCHES_MAX,
          offset: FIRST_PAGE,
        };

        const found = await loader.search(query);

        return found.ids;
      },
    };
  });
}
