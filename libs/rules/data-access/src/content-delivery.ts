import { inject, InjectionToken } from '@angular/core';
import { ContentContract, ContentListContract, HomebrewContentContract } from '@pioneer/rules/rule-elements';
import type {
  BundleBody,
  BundleFile,
  ContentFacetQuery,
  ContentListPage,
  ContentListQuery,
  ContentManifest,
} from '@pioneer/rules/rule-elements';
import { ContentSearchContract } from '@pioneer/rules/sdk';
import type { ContentPackId, ContentSearchQuery, ContentSearchResult, PackId } from '@pioneer/rules/sdk';
import type { ContentLocale, FacetPage } from '@pioneer/shared/kernel';
import { ApiClient } from '@pioneer/shared/web';

/** Port: where the browser asks for content it doesn't hold. The API serves it; tests serve packs from memory. */
export interface ContentDelivery {
  /** The bundles of the official packs, with names and descriptions in `locale`. */
  readonly manifest: (locale: ContentLocale) => Promise<ContentManifest>;
  readonly bundle: (pack: PackId, file: BundleFile) => Promise<BundleBody>;
  /** The bundles of the homebrew `packs` (and what they extend) the signed-in user may read. */
  readonly homebrewManifest: (packs: ReadonlyArray<ContentPackId>, locale: ContentLocale) => Promise<ContentManifest>;
  readonly homebrewBundle: (pack: PackId, file: BundleFile) => Promise<BundleBody>;
  /** Full-text search on the server: the ids of the entries that match, best first. */
  readonly search: (query: ContentSearchQuery) => Promise<ContentSearchResult>;
  /** A page of the entries the server's filters keep (content-model.md, "Filters"). */
  readonly list: (query: ContentListQuery) => Promise<ContentListPage>;
  /** The values of one property among the entries the filters keep, each with how many have it. */
  readonly facets: (query: ContentFacetQuery) => Promise<FacetPage>;
}

function apiDelivery(api: ApiClient): ContentDelivery {
  return {
    manifest: async (locale: ContentLocale): Promise<ContentManifest> =>
      api.call(ContentContract.manifest, { params: {}, query: { locale }, body: undefined }),
    bundle: async (pack: PackId, file: BundleFile): Promise<BundleBody> =>
      api.call(ContentContract.bundle, { params: { pack, file }, body: undefined }),
    homebrewManifest: async (packs: ReadonlyArray<ContentPackId>, locale: ContentLocale): Promise<ContentManifest> =>
      api.call(HomebrewContentContract.manifest, { params: {}, body: { packs, locale } }),
    homebrewBundle: async (pack: PackId, file: BundleFile): Promise<BundleBody> =>
      api.call(HomebrewContentContract.bundle, { params: { pack, file }, body: undefined }),
    search: async (query: ContentSearchQuery): Promise<ContentSearchResult> =>
      api.call(ContentSearchContract.search, { params: {}, query, body: undefined }),
    list: async (query: ContentListQuery): Promise<ContentListPage> =>
      api.call(ContentListContract.list, { params: {}, query, body: undefined }),
    facets: async (query: ContentFacetQuery): Promise<FacetPage> =>
      api.call(ContentListContract.facets, { params: {}, query, body: undefined }),
  };
}

/** How content is fetched: the content routes of the API. */
export const CONTENT_DELIVERY = new InjectionToken<ContentDelivery>('CONTENT_DELIVERY', {
  providedIn: 'root',
  factory: (): ContentDelivery => apiDelivery(inject(ApiClient)),
});
