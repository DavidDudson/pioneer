import { ContentListContract } from '@pioneer/rules/rule-elements';
import type { ContentPackId } from '@pioneer/rules/sdk';
import type { UserId } from '@pioneer/shared/kernel';
import { ContractRouter } from '@pioneer/shared/server';
import type { RequestAuthenticator } from '@pioneer/shared/server';

import type { ContentListRepository } from './content-list-repository';
import { HOMEBREW_SEARCH_CACHE_CONTROL, SEARCH_CACHE_CONTROL } from './content-search-routes';
import type { SearchableHomebrew } from './content-search-routes';

/** Response headers as the framework holds them. */
type Headers = Record<string, string | number | undefined>;

/** Who asked, the packs they named and the response headers to set. */
interface Asked {
  readonly actor: UserId | undefined;
  readonly named: ReadonlyArray<ContentPackId>;
  readonly headers: Headers;
}

/**
 * The homebrew packs among `named` that `actor` may read, and the cache headers to answer with: a request naming
 * packs is for that user alone (`private`), one naming none is the same for everyone (`public`).
 */
async function readablePacks(
  homebrew: SearchableHomebrew,
  { actor, named, headers }: Asked,
): Promise<ReadonlyArray<ContentPackId>> {
  const any = named.length > 0;
  const packs = any ? await homebrew.readable(actor, named) : [];
  headers['cache-control'] = any ? HOMEBREW_SEARCH_CACHE_CONTROL : SEARCH_CACHE_CONTROL;

  if (!any) {
    // A renewed session cookie is for this user alone; a shared cache must never replay it.
    delete headers['set-cookie'];
  }

  return packs;
}

/**
 * HTTP adapter for the content list and its facet counts. Anyone may list official content (ADR-0007); a request that
 * names homebrew packs also lists those the signed-in caller may read, as a search does.
 */
export function contentListRoutes(
  list: ContentListRepository,
  homebrew: SearchableHomebrew,
  auth: RequestAuthenticator,
): ContractRouter['app'] {
  return new ContractRouter('content-list-routes')
    .handleMaybeSignedIn(ContentListContract.list, auth, async ({ actor, query, responseHeaders }) =>
      list.list({
        ...query,
        packs: await readablePacks(homebrew, { actor, named: query.packs, headers: responseHeaders }),
      }),
    )
    .handleMaybeSignedIn(ContentListContract.facets, auth, async ({ actor, query, responseHeaders }) =>
      list.facets({
        ...query,
        packs: await readablePacks(homebrew, { actor, named: query.packs, headers: responseHeaders }),
      }),
    ).app;
}
