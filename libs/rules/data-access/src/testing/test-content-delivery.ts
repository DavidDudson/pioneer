import type { Provider } from '@angular/core';
import { BundleHash, bundleLocale, bundlePath, contentBundles } from '@pioneer/rules/rule-elements';
import type {
  BundleBody,
  BundleFile,
  CanonicalJson,
  ContentBundles,
  ContentEntry,
  ContentFacetQuery,
  ContentListPage,
  ContentListQuery,
  ContentManifest,
  LocaleTexts,
  PackContentsLoader,
} from '@pioneer/rules/rule-elements';
import { contentPackId, isLegacyLicense, SearchTotal } from '@pioneer/rules/sdk';
import type { ContentPackId, ContentSearchQuery, ContentSearchResult, PackId } from '@pioneer/rules/sdk';
import { SOURCE_CONTENT_LOCALE } from '@pioneer/shared/kernel';
import type { ContentLocale, FacetPage } from '@pioneer/shared/kernel';

import { CONTENT_BUNDLE_STORE } from '../bundle-store';
import type { BundleStore } from '../bundle-store';
import type { ContentDelivery } from '../content-delivery';
import { CONTENT_DELIVERY } from '../content-delivery';
import { MemoryBundleStore } from '../memory-bundle-store';
import { facetPage, listPage, matches } from './in-memory-list';

/** A prime below 2^32, so a running hash times a small multiplier stays an exact number. */
const MODULUS = 4_294_967_291;

/** Two small primes, so the two halves of a hash differ. */
const FIRST_MULTIPLIER = 31;
const SECOND_MULTIPLIER = 131;
const HEX = 16;
const WORD_DIGITS = 8;

/** A polynomial hash of `text` with `multiplier`, as 8 hex digits. */
function polynomial(text: string, multiplier: number): string {
  let hash = 0;

  for (const character of text) {
    hash = (hash * multiplier + (character.codePointAt(0) ?? 0)) % MODULUS;
  }

  return hash.toString(HEX).padStart(WORD_DIGITS, '0');
}

/** A stable hash the browser can take without SHA-256: tests only need equal input to give equal names. */
function testHash(json: CanonicalJson): BundleHash {
  return BundleHash.parse(`${polynomial(json, FIRST_MULTIPLIER)}${polynomial(json, SECOND_MULTIPLIER)}`);
}

/** One step of the bundle cache: the bundles of the loaders on the path here, and the steps for each next loader. */
interface BuiltBundles {
  bundles?: Promise<ContentBundles>;
  readonly next: WeakMap<PackContentsLoader, BuiltBundles>;
}

/**
 * Bundles built per sequence of pack loaders, shared by every delivery serving the same loaders in the same order
 * (each test builds its own list), so the specs that open pages do not rebuild and rehash Player Core's import.
 */
const built: BuiltBundles = { next: new WeakMap() };

async function build(packs: ReadonlyArray<PackContentsLoader>, texts?: LocaleTexts): Promise<ContentBundles> {
  const contents = await Promise.all(packs.map(async (pack) => pack.load()));

  return contentBundles(contents, testHash, texts);
}

async function bundlesOf(packs: ReadonlyArray<PackContentsLoader>, texts?: LocaleTexts): Promise<ContentBundles> {
  if (texts !== undefined) {
    return build(packs, texts);
  }

  let step = built;

  for (const pack of packs) {
    const next = step.next.get(pack) ?? { next: new WeakMap() };
    step.next.set(pack, next);
    step = next;
  }

  step.bundles ??= build(packs);

  return step.bundles;
}

/** What a test delivery was asked for, by URL path. */
export type DeliveryRequest =
  | 'manifest'
  | 'homebrew-manifest'
  | 'search'
  | 'list'
  | 'facets'
  | `${PackId}/${BundleFile}`
  | `homebrew:${PackId}/${BundleFile}`;

/**
 * Serves packs' bundles from memory, as the content routes would, and records each request. Set `offline` to make
 * every request fail as a dropped connection does.
 */
export class TestContentDelivery implements ContentDelivery {
  public offline = false;
  public readonly requests: Array<DeliveryRequest> = [];
  #packs: ReadonlyArray<PackContentsLoader>;
  readonly #homebrew: ReadonlyArray<PackContentsLoader>;
  readonly #translations = new Map<ContentLocale, LocaleTexts>();
  #bundles: Promise<ContentBundles> | undefined;

  /** Serves `packs` publicly, and `homebrew` to the signed-in user who asks for them. */
  public constructor(packs: ReadonlyArray<PackContentsLoader>, homebrew: ReadonlyArray<PackContentsLoader> = []) {
    this.#packs = packs;
    this.#homebrew = homebrew;
  }

  /** Serves `packs` from now on, as a deploy that re-seeds them does: bundles no longer current fail. */
  public reseed(packs: ReadonlyArray<PackContentsLoader>): void {
    this.#packs = packs;
    this.#bundles = undefined;
  }

  /** Serves `texts` as the translation of the served entries into its locale, from now on. */
  public translate(texts: LocaleTexts): void {
    this.#translations.set(texts.locale, texts);
    this.#bundles = undefined;
  }

  public readonly manifest = async (locale: ContentLocale = SOURCE_CONTENT_LOCALE): Promise<ContentManifest> => {
    this.requests.push('manifest');
    this.#checkOnline();
    const { manifest } = await this.#built(locale);

    return manifest;
  };

  public readonly bundle = async (pack: PackId, file: BundleFile): Promise<BundleBody> => {
    this.requests.push(`${pack}/${file}`);
    this.#checkOnline();
    const { bodies } = await this.#built(bundleLocale(file));
    const body = bodies.get(bundlePath(pack, file));

    if (body === undefined) {
      throw new Error(`No bundle ${pack}/${file}`);
    }

    return body;
  };

  public readonly homebrewManifest = async (
    asked: ReadonlyArray<ContentPackId>,
    locale: ContentLocale = SOURCE_CONTENT_LOCALE,
  ): Promise<ContentManifest> => {
    this.requests.push('homebrew-manifest');
    this.#checkOnline();
    const { manifest } = await bundlesOf(this.#homebrew, this.#translations.get(locale));

    return { packs: manifest.packs.filter((pack) => asked.includes(contentPackId(pack.id))) };
  };

  public readonly homebrewBundle = async (pack: PackId, file: BundleFile): Promise<BundleBody> => {
    this.requests.push(`homebrew:${pack}/${file}`);
    this.#checkOnline();
    const { bodies } = await bundlesOf(this.#homebrew, this.#translations.get(bundleLocale(file)));
    const body = bodies.get(bundlePath(pack, file));

    if (body === undefined) {
      throw new Error(`No homebrew bundle ${pack}/${file}`);
    }

    return body;
  };

  /** The entries of the served packs that have all the words, names first; every page holds them all. */
  public readonly search = async ({ query, kinds, legacy }: ContentSearchQuery): Promise<ContentSearchResult> => {
    this.requests.push('search');
    this.#checkOnline();
    const contents = await Promise.all(this.#packs.map(async (pack) => pack.load()));

    const found = contents
      .filter((pack) => legacy || !isLegacyLicense(pack.file.license))
      .flatMap((pack) => pack.entries)
      .filter((entry) => (kinds.length === 0 || kinds.includes(entry.kind)) && matches(entry, query));

    return { ids: found.map(({ id }) => id), total: SearchTotal.parse(found.length) };
  };

  /** The entries the filters keep, by name, a page of them: the server's list, worked out in memory. */
  public readonly list = async (query: ContentListQuery): Promise<ContentListPage> => {
    this.requests.push('list');
    this.#checkOnline();

    return listPage(await this.#entries(query), query);
  };

  /** The values of a property among the entries the filters keep, most common first, as the server counts them. */
  public readonly facets = async (query: ContentFacetQuery): Promise<FacetPage> => {
    this.requests.push('facets');
    this.#checkOnline();

    return facetPage(await this.#entries(query), query);
  };

  /** The official packs' entries, and those of the homebrew packs `query` names. */
  async #entries({
    legacy,
    packs,
  }: {
    readonly legacy: boolean;
    readonly packs: ReadonlyArray<string>;
  }): Promise<ReadonlyArray<ContentEntry>> {
    const asked = this.#homebrew.filter((pack) => packs.includes(contentPackId(pack.id)));
    const contents = await Promise.all([...this.#packs, ...asked].map(async (pack) => pack.load()));

    return contents.filter((pack) => legacy || !isLegacyLicense(pack.file.license)).flatMap((pack) => pack.entries);
  }

  async #built(locale: ContentLocale): Promise<ContentBundles> {
    const texts = this.#translations.get(locale);

    if (texts !== undefined) {
      return bundlesOf(this.#packs, texts);
    }

    this.#bundles ??= bundlesOf(this.#packs);

    return this.#bundles;
  }

  #checkOnline(): void {
    if (this.offline) {
      throw new TypeError('Failed to fetch');
    }
  }
}

/** Content served by `delivery` and kept in `store`; pass one store to two TestBeds to model a second visit. */
export function provideContentTesting(
  delivery: ContentDelivery,
  store: BundleStore = new MemoryBundleStore(),
): Array<Provider> {
  return [
    { provide: CONTENT_DELIVERY, useValue: delivery },
    { provide: CONTENT_BUNDLE_STORE, useValue: store },
  ];
}

/**
 * Builds the bundles a delivery serving `packs` will serve, so a page opened next renders within a test's
 * `vi.waitFor`: the first build of Player Core's import takes seconds on a slow runner, and later ones reuse it.
 */
export async function prebuildContentTesting(packs: ReadonlyArray<PackContentsLoader>): Promise<void> {
  await bundlesOf(packs);
}
