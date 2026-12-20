import { inject, Injectable } from '@angular/core';
import {
  bundlePath,
  contentPackFromKindEntries,
  ContentRegistry,
  descriptionFromBundle,
  descriptionShard,
  entriesFromBundles,
} from '@pioneer/rules/rule-elements';
import type {
  BundleBody,
  BundleFile,
  ContentEntry,
  ContentFacetQuery,
  ContentListPage,
  ContentListQuery,
  ContentManifest,
  ContentPack,
  FetchedKind,
  KindBundles,
  LocalisedDescription,
  PackBundles,
} from '@pioneer/rules/rule-elements';
import { ContentKind } from '@pioneer/rules/sdk';
import type { ContentPackId, ContentSearchQuery, ContentSearchResult, PackId } from '@pioneer/rules/sdk';
import type { FacetPage } from '@pioneer/shared/kernel';
import { IDLE_SCHEDULER } from '@pioneer/shared/web';

import { ContentBundleCache } from './content-bundle-cache';
import { CONTENT_DELIVERY } from './content-delivery';
import { CONTENT_ENTRY_CACHE, CONTENT_PACK_CACHE } from './content-pack-cache';

/**
 * Kinds a page is likely to need after one it loaded: the next steps of building a character. Prefetched when idle,
 * so the next step is already in the store.
 */
const LIKELY_NEXT: Readonly<Partial<Record<ContentKind, ReadonlyArray<ContentKind>>>> = {
  [ContentKind.Ancestry]: [ContentKind.AncestryFeature, ContentKind.Heritage, ContentKind.Language],
  [ContentKind.Heritage]: [ContentKind.Background],
  [ContentKind.Background]: [ContentKind.Class],
  [ContentKind.Class]: [ContentKind.ClassFeature, ContentKind.Feat],
};

/** The kinds likely next after `kinds`, less those. */
function likelyNext(kinds: ReadonlyArray<ContentKind>): ReadonlyArray<ContentKind> {
  const next = new Set(kinds.flatMap((kind) => LIKELY_NEXT[kind] ?? []));

  return [...next].filter((kind) => !kinds.includes(kind));
}

/** Where a pack's bundles are fetched from: the public ones, or the signed-in user's homebrew. */
type BundleFetch = (pack: PackId, file: BundleFile) => Promise<BundleBody>;

/** A kind's two bundles of `pack`, fetched together. */
async function fetchKind(pack: PackId, { mechanics, names }: KindBundles, fetch: BundleFetch): Promise<FetchedKind> {
  const [mechanicsBody, namesBody] = await Promise.all([fetch(pack, mechanics), fetch(pack, names)]);

  return { mechanics: mechanicsBody, names: namesBody };
}

/** The file of `entry`'s shard of its kind's descriptions, when its pack is in `manifest` and the entry has one. */
function shardFile(manifest: ContentManifest, entry: ContentEntry): BundleFile | undefined {
  const shard = descriptionShard(entry.id);

  return manifest.packs
    .find((pack) => pack.id === entry.pack)
    ?.kinds.find((bundles) => bundles.kind === entry.kind)
    ?.descriptions.find((bundle) => bundle.shard === shard)?.file;
}

/** A pack's bundles for `kinds`, of the kinds it has. */
function kindsIn(pack: PackBundles, kinds: ReadonlyArray<ContentKind>): ReadonlyArray<KindBundles> {
  return pack.kinds.filter((bundles) => kinds.includes(bundles.kind));
}

/** The files of the bundles of `kinds`: each one's mechanics and names. */
function bundlesOf(kinds: ReadonlyArray<KindBundles>): ReadonlyArray<BundleFile> {
  return kinds.flatMap(({ mechanics, names }) => [mechanics, names]);
}

/** What a pack built from `kinds` is kept under: the paths of its bundles, which carry their hashes. */
/** Where a kind's entries are kept in the entry cache: the paths of its mechanics and names bundles. */
function entryKey(pack: PackId, bundles: KindBundles): string {
  return [bundles.mechanics, bundles.names].map((each) => bundlePath(pack, each)).join('\n');
}

function packKey(pack: PackBundles, kinds: ReadonlyArray<KindBundles>): string {
  return [pack.file, ...bundlesOf(kinds)].map((each) => bundlePath(pack.id, each)).join('\n');
}

/**
 * Builds `ContentRegistry`s in the browser from the content bundles: every pack the manifest names, with only the
 * kinds asked for, so a page fetches only what its engine reads (spells only when a caster needs them).
 * A pack built from the same bundles before is reused from `CONTENT_PACK_CACHE` rather than checked again.
 */
@Injectable({ providedIn: 'root' })
export class ContentLoader {
  readonly #cache = inject(ContentBundleCache);
  readonly #delivery = inject(CONTENT_DELIVERY);
  readonly #whenIdle = inject(IDLE_SCHEDULER);
  readonly #packs = inject(CONTENT_PACK_CACHE);
  readonly #entries = inject(CONTENT_ENTRY_CACHE);
  readonly #official: BundleFetch = async (pack, file) => this.#cache.bundle(pack, file);
  readonly #homebrew: BundleFetch = async (pack, file) => this.#cache.homebrewBundle(pack, file);

  /**
   * A registry of every official pack with the entries of `kinds`, then the homebrew `homebrew` packs the user may read
   * (a character's or a campaign's, with what they extend), then, unless `prefetch` is false, the likely next kinds
   * prefetched when idle. The character list asks for no prefetch: it reads names, and the next steps are not its own. A load
   * that fails reads the manifests again and tries once more: a re-seed since the session read them makes the bundles
   * they name a 404.
   */
  public async registry(
    kinds: ReadonlyArray<ContentKind>,
    homebrew: ReadonlyArray<ContentPackId> = [],
    prefetch = true,
  ): Promise<ContentRegistry> {
    try {
      return await this.#build(kinds, homebrew, prefetch);
    } catch {
      this.#cache.forgetManifest();
      this.#cache.forgetHomebrew();

      return this.#build(kinds, homebrew, prefetch);
    }
  }

  /**
   * Fetches the manifest and the official bundles of `kinds` into the store, so a `registry` of them asked for next
   * finds them held. For a page that knows what it will need before it knows everything its registry is built over
   * (the sheet's waits for the character's packs). Never rejects: a failed fetch is only fetched again by `registry`.
   */
  public async warm(kinds: ReadonlyArray<ContentKind>): Promise<void> {
    try {
      const manifest = await this.#cache.manifest();
      await Promise.all(
        manifest.packs.map(async (pack) =>
          Promise.all([
            this.#official(pack.id, pack.file),
            ...kindsIn(pack, kinds).map(async (bundles) => fetchKind(pack.id, bundles, this.#official)),
          ]),
        ),
      );
    } catch {
      // Not warmed: `registry` fetches what it needs.
    }
  }

  /**
   * The entries whose name or description match the words of `query`, best first, as the server finds them. Unlike
   * the bundles it is not kept in the browser, so it fails offline.
   */
  public async search(query: ContentSearchQuery): Promise<ContentSearchResult> {
    return this.#delivery.search(query);
  }

  /**
   * A page of the entries the filters keep, as the server lists them: filtered and ordered by the database, so only a
   * page is fetched. Like search it is not kept in the browser, so it fails offline.
   */
  public async list(query: ContentListQuery): Promise<ContentListPage> {
    return this.#delivery.list(query);
  }

  /** The values `query.property` takes among the entries the filters keep, each with how many have it. */
  public async facets(query: ContentFacetQuery): Promise<FacetPage> {
    return this.#delivery.facets(query);
  }

  /**
   * `entry`'s description in the viewer's content locale, fetched from its shard of the kind's description bundles: a
   * shard is fetched when an entry in it is first opened and kept in the store after, so the entry's neighbours cost
   * nothing. It is the source locale's, marked `untranslated`, when the locale has no translation of it. Undefined when
   * the entry has no description, so the caller shows its summary. A failed fetch reads the manifests again and tries
   * once more, as `registry` does.
   */
  public async description(
    entry: ContentEntry,
    homebrew: ReadonlyArray<ContentPackId> = [],
  ): Promise<LocalisedDescription | undefined> {
    try {
      return await this.#description(entry, homebrew);
    } catch {
      this.#cache.forgetManifest();
      this.#cache.forgetHomebrew();

      return this.#description(entry, homebrew);
    }
  }

  async #description(
    entry: ContentEntry,
    homebrew: ReadonlyArray<ContentPackId>,
  ): Promise<LocalisedDescription | undefined> {
    const [manifest, brewed] = await Promise.all([this.#cache.manifest(), this.#cache.homebrewManifest(homebrew)]);
    const official = manifest.packs.some((pack) => pack.id === entry.pack);
    const file = shardFile(official ? manifest : brewed, entry);

    if (file === undefined) {
      return undefined;
    }

    const body = await (official ? this.#official : this.#homebrew)(entry.pack, file);

    try {
      return descriptionFromBundle(body, entry.id);
    } catch (error) {
      // A kept body that no longer reads must not stick: drop it, so the retry fetches it again.
      await this.#cache.forget(entry.pack, [file]);
      throw error;
    }
  }

  async #build(
    kinds: ReadonlyArray<ContentKind>,
    homebrew: ReadonlyArray<ContentPackId>,
    prefetch: boolean,
  ): Promise<ContentRegistry> {
    const [manifest, brewed] = await Promise.all([this.#cache.manifest(), this.#cache.homebrewManifest(homebrew)]);

    const packs = await Promise.all([
      ...manifest.packs.map(async (pack) => this.#pack(pack, kinds, this.#official)),
      ...brewed.packs.map(async (pack) => this.#pack(pack, kinds, this.#homebrew)),
    ]);

    const registry = new ContentRegistry();

    for (const pack of packs) {
      registry.register(pack);
    }

    if (prefetch) {
      this.#prefetch(manifest, likelyNext(kinds));
    }

    return registry;
  }

  async #pack(pack: PackBundles, kinds: ReadonlyArray<ContentKind>, fetch: BundleFetch): Promise<ContentPack> {
    const wanted = kindsIn(pack, kinds);

    const [file, ...kindBodies] = await Promise.all([
      fetch(pack.id, pack.file),
      ...wanted.map(async (bundles) => ({ bundles, fetched: await fetchKind(pack.id, bundles, fetch) })),
    ]);

    const key = packKey(pack, wanted);
    const built = this.#packs.get(key);

    if (built !== undefined) {
      return built;
    }

    try {
      const contentPack = contentPackFromKindEntries(
        file,
        kindBodies.map(({ bundles, fetched }) => this.#kindEntries(pack.id, bundles, fetched)),
      );

      this.#packs.set(key, contentPack);

      return contentPack;
    } catch (error) {
      // A kept body that no longer reads (a truncated record) must not stick: drop it, so the retry fetches it again.
      await this.#forget(pack, wanted);
      throw error;
    }
  }

  /** Drops what was kept of `kinds`, bodies and the entries read from them, so the next try starts from the fetch. */
  async #forget(pack: PackBundles, kinds: ReadonlyArray<KindBundles>): Promise<void> {
    for (const bundles of kinds) {
      this.#entries.delete(entryKey(pack.id, bundles));
    }

    await this.#cache.forget(pack.id, [pack.file, ...bundlesOf(kinds)]);
  }

  /** A kind's entries, read once whichever set of kinds asks for them: the same bundles give the same entry objects. */
  #kindEntries(pack: PackId, bundles: KindBundles, fetched: FetchedKind): ReadonlyArray<ContentEntry> {
    const key = entryKey(pack, bundles);
    const kept = this.#entries.get(key);

    if (kept !== undefined) {
      return kept;
    }

    const read = entriesFromBundles(fetched);
    this.#entries.set(key, read);

    return read;
  }

  /** Fetches `kinds` into the store when the browser is idle. A failure only means they are fetched when needed. */
  #prefetch(manifest: ContentManifest, kinds: ReadonlyArray<ContentKind>): void {
    if (kinds.length === 0) {
      return;
    }

    this.#whenIdle(() => {
      // oxlint-disable-next-line typescript/no-floating-promises -- fetchKinds catches every error, so it never rejects
      this.#fetchKinds(manifest, kinds);
    });
  }

  async #fetchKinds(manifest: ContentManifest, kinds: ReadonlyArray<ContentKind>): Promise<void> {
    const fetches = manifest.packs.flatMap((pack) =>
      kindsIn(pack, kinds).map(async (bundles) => fetchKind(pack.id, bundles, this.#official)),
    );

    try {
      await Promise.all(fetches);
    } catch {
      // Not prefetched: the kinds are fetched when a page needs them.
    }
  }
}
