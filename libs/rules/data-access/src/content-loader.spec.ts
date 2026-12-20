import { TestBed } from '@angular/core/testing';
import { ContentEntry, ContentFacetQuery, ContentListQuery, packContentsFromFiles } from '@pioneer/rules/rule-elements';
import type { ContentRegistry, PackContents, PackContentsLoader } from '@pioneer/rules/rule-elements';
import {
  AncestryId,
  contentId,
  ContentKind,
  ContentSearchQuery,
  ContentText,
  EntrySlug,
  PackId,
  SearchText,
} from '@pioneer/rules/sdk';
import type { JsonObject } from '@pioneer/rules/sdk/testing';
import { IDLE_SCHEDULER } from '@pioneer/shared/web';
import { beforeEach, describe, expect, it } from 'vitest';

import type { BundleStore } from './bundle-store';
import { ContentLoader } from './content-loader';
import { CONTENT_PACK_CACHE } from './content-pack-cache';
import type { ContentPackCache } from './content-pack-cache';
import { MemoryBundleStore } from './memory-bundle-store';
import { provideContentTesting, TestContentDelivery } from './testing';

const PACK = PackId.parse('homebrew');
const packFile = { id: PACK, title: 'Homebrew', publisher: 'Someone', license: 'homebrew' };
const idOf = (slug: string): string => contentId(PACK, EntrySlug.parse(slug));

/** An entry as JSON. */
interface EntryFixture {
  readonly id: string;
  readonly pack: string;
  readonly kind: string;
  readonly slug: string;
  readonly name: string;
  readonly rarity: string;
  readonly traits: ReadonlyArray<string>;
  readonly sources: ReadonlyArray<unknown>;
  readonly description: ReadonlyArray<unknown>;
  readonly rules: ReadonlyArray<unknown>;
  readonly data: JsonObject;
}

function entry(kind: string, name: string, data: JsonObject): EntryFixture {
  const slug = `${kind}:${name}`;

  return {
    id: idOf(slug),
    pack: PACK,
    kind,
    slug,
    name: `${name} name`,
    rarity: 'common',
    traits: [],
    sources: [{ kind: 'book', book: 'player-core', page: 1 }],
    description: [],
    rules: [],
    data,
  };
}

const ancestry = entry('ancestry', 'lizardfolk', {
  hitPoints: 8,
  size: 'medium',
  speed: 25,
  boosts: [['str'], ['wis']],
  flaws: ['int'],
  languages: [idOf('language:common')],
  additionalLanguages: { count: 0, options: [] },
  reach: 5,
});

const common = entry('language', 'common', {});

/** A `filters` query value holding one condition on rarity. */
const rarity = (operator: string, value: string): string =>
  JSON.stringify([{ property: 'rarity', operator, values: [value] }]);

const contents: PackContents = packContentsFromFiles(packFile, [[ancestry, common]]);
const packs: ReadonlyArray<PackContentsLoader> = [{ id: PACK, load: async (): Promise<PackContents> => contents }];
const spoken = [{ type: 'paragraph', content: [{ type: 'text', text: 'Spoken everywhere.' }] }];
const SPOKEN_DESCRIPTION = { text: spoken, untranslated: false };
const described: PackContents = packContentsFromFiles(packFile, [[ancestry, { ...common, description: spoken }]]);

const describedPacks: ReadonlyArray<PackContentsLoader> = [
  { id: PACK, load: async (): Promise<PackContents> => described },
];

const renamed: PackContents = packContentsFromFiles(packFile, [[ancestry, { ...common, name: 'Common (Taldane)' }]]);
const reseeded: ReadonlyArray<PackContentsLoader> = [{ id: PACK, load: async (): Promise<PackContents> => renamed }];

interface Loaded {
  readonly loader: ContentLoader;
  readonly delivery: TestContentDelivery;
  /** Runs the work scheduled for idle. */
  readonly idle: () => void;
}

/** A loader over `store`, building into `packCache`: a fresh one unless a test shares it, so each test parses anew. */
function load(
  store: BundleStore = new MemoryBundleStore(),
  packCache: ContentPackCache = new Map(),
  served: ReadonlyArray<PackContentsLoader> = packs,
): Loaded {
  const delivery = new TestContentDelivery(served);
  const waiting: Array<() => void> = [];
  TestBed.configureTestingModule({
    providers: [
      ...provideContentTesting(delivery, store),
      { provide: CONTENT_PACK_CACHE, useValue: packCache },
      {
        provide: IDLE_SCHEDULER,
        useValue: (task: () => void): void => {
          waiting.push(task);
        },
      },
    ],
  });

  const idle = (): void => {
    for (const task of waiting.splice(0)) {
      task();
    }
  };

  return { loader: TestBed.inject(ContentLoader), delivery, idle };
}

/** The description shards `requests` fetched. */
function descriptionRequests(requests: ReadonlyArray<string>): ReadonlyArray<string> {
  return requests.filter((request) => request.includes('.desc.'));
}

/** The kinds `requests` fetched bundles of, in order. */
function kindsFetched(requests: ReadonlyArray<string>): ReadonlyArray<string> {
  return requests.flatMap((request) => /\/(?<kind>[a-z-]+)\.mech\./u.exec(request)?.groups?.['kind'] ?? []);
}

/** A loader that has already fetched the ancestry bundle, as a page past its first request. */
async function loadedAncestry(): Promise<Loaded> {
  const loaded = load();
  await loaded.loader.registry([ContentKind.Ancestry]);

  return loaded;
}

/** A later visit: a fresh page over the same `store`, and `packCache` when it shares one. */
function nextVisit(
  store: BundleStore,
  packCache: ContentPackCache = new Map(),
  served: ReadonlyArray<PackContentsLoader> = packs,
): Loaded {
  TestBed.resetTestingModule();

  return load(store, packCache, served);
}

/** The slugs of the languages the first pack of `registry` holds besides what was asked for. */
function otherSlugs(registry: ContentRegistry): ReadonlyArray<string> {
  return registry.packs[0]?.otherEntries.map((language) => language.slug) ?? [];
}

/** The registry of the language kind, as a page asks for it once the ancestry is read. */
const languageRegistry = async (loader: ContentLoader): Promise<ContentRegistry> =>
  loader.registry([ContentKind.Language]);

/** Reads the common language's description from `loader`, `times` over, and checks it is the spoken one. */
async function readSpoken(loader: ContentLoader, language: ContentEntry, times = 1): Promise<void> {
  for (let read = 0; read < times; read += 1) {
    // oxlint-disable-next-line no-await-in-loop -- each read must finish before the next, to see the first one kept
    await expect(loader.description(language)).resolves.toStrictEqual(SPOKEN_DESCRIPTION);
  }
}

function query(kinds: ReadonlyArray<ContentKind>): ContentSearchQuery {
  return ContentSearchQuery.parse({ query: SearchText.parse('common'), kinds: kinds.join(',') });
}

describe(ContentLoader, () => {
  let store: MemoryBundleStore;

  beforeEach(() => {
    store = new MemoryBundleStore();
  });

  it('builds a registry of the kinds asked for', async () => {
    const { loader } = load(store);

    const registry = await loader.registry([ContentKind.Ancestry]);

    const lizardfolk = registry.ancestry(AncestryId.parse(idOf('ancestry:lizardfolk')));
    expect(lizardfolk?.definition.name).toBe(ContentText.parse('lizardfolk name'));
    expect(lizardfolk?.pack.manifest.title).toBe(ContentText.parse('Homebrew'));
  });

  it('fetches only the kinds asked for, and prefetches nothing when told not to', async () => {
    const { loader, delivery, idle } = load();

    await loader.registry([ContentKind.Ancestry], [], false);
    idle();

    expect(kindsFetched(delivery.requests)).toStrictEqual(['ancestry']);
  });

  it('prefetches the likely next kinds when idle', async () => {
    const { delivery, idle } = await loadedAncestry();

    idle();

    await expect.poll(() => kindsFetched(delivery.requests)).toStrictEqual(['ancestry', 'language']);
  });

  it('a later registry of a prefetched kind needs no request', async () => {
    const { loader, delivery, idle } = await loadedAncestry();
    idle();
    await expect.poll(() => kindsFetched(delivery.requests)).toHaveLength(2);
    const before = delivery.requests.length;

    expect(otherSlugs(await languageRegistry(loader))).toStrictEqual(['language:common']);
    expect(delivery.requests).toHaveLength(before);
  });

  it('a prefetch that fails is dropped, and the kind loads when needed', async () => {
    const { loader, delivery, idle } = await loadedAncestry();
    delivery.offline = true;

    idle();
    await expect.poll(() => kindsFetched(delivery.requests)).toStrictEqual(['ancestry', 'language']);
    delivery.offline = false;
    expect(otherSlugs(await languageRegistry(loader))).toStrictEqual(['language:common']);
  });

  it('reads the manifest again when a re-seed since it was read leaves a bundle gone', async () => {
    const { loader, delivery } = await loadedAncestry();
    delivery.reseed(reseeded);

    const registry = await languageRegistry(loader);

    expect(registry.packs[0]?.otherEntries.map((language) => String(language.name))).toStrictEqual([
      'Common (Taldane)',
    ]);
    expect(delivery.requests.filter((request) => request === 'manifest')).toHaveLength(2);
  });

  it('a kept bundle that no longer reads is fetched again', async () => {
    const first = load(store);
    await first.loader.registry([ContentKind.Ancestry]);
    const keys = await store.keys();
    const mechanics = keys.filter((kept) => kept.includes('ancestry.mech.'));
    await Promise.all(mechanics.map(async (key) => store.write(key, [{ truncated: true }])));
    const { loader } = nextVisit(store);

    const registry = await loader.registry([ContentKind.Ancestry]);

    expect(registry.ancestries()).toHaveLength(1);
  });

  it('reuses a pack built from the same bundles, still reading them, in a later page', async () => {
    const packCache: ContentPackCache = new Map();
    const first = await load(store, packCache).loader.registry([ContentKind.Ancestry]);
    const { loader, delivery } = nextVisit(store, packCache);

    const second = await loader.registry([ContentKind.Ancestry]);

    expect(second.packs[0]).toBe(first.packs[0]);
    expect(delivery.requests).toStrictEqual(['manifest']);
    await loader.registry([ContentKind.Ancestry, ContentKind.Language]);
    expect(packCache.size).toBe(2);
  });

  describe('description', () => {
    const language = ContentEntry.parse({ ...common, description: spoken });

    it('fetches the entry’s shard, and only that, once it is opened', async () => {
      const { loader, delivery } = load(store, new Map(), describedPacks);

      await readSpoken(loader, language);
      expect(descriptionRequests(delivery.requests)).toHaveLength(1);
      expect(descriptionRequests(delivery.requests)[0]).toMatch(/^homebrew\/language\.desc\.en\.[\da-f]\./u);
    });

    it('serves a shard already read without another request, and from the store on a later visit', async () => {
      const first = load(store, new Map(), describedPacks);
      await readSpoken(first.loader, language, 2);
      expect(descriptionRequests(first.delivery.requests)).toHaveLength(1);
      const { loader, delivery } = nextVisit(store, new Map(), describedPacks);

      await readSpoken(loader, language);
      expect(delivery.requests).toStrictEqual(['manifest']);
    });

    it('is undefined, without a request, for an entry with no description', async () => {
      const { loader, delivery } = load();

      await expect(loader.description(ContentEntry.parse(common))).resolves.toBeUndefined();
      expect(descriptionRequests(delivery.requests)).toStrictEqual([]);
    });

    it('fetches a kept shard that no longer reads again', async () => {
      const first = load(store, new Map(), describedPacks);
      await readSpoken(first.loader, language);
      const kept = await store.keys();
      const shards = kept.filter((key) => key.includes('.desc.'));
      await Promise.all(shards.map(async (key) => store.write(key, { [language.id]: 'truncated' })));
      const { loader } = nextVisit(store, new Map(), describedPacks);

      await expect(loader.description(language)).resolves.toStrictEqual(SPOKEN_DESCRIPTION);
    });
  });

  describe('search', () => {
    let served: Loaded;

    beforeEach(() => {
      served = load(store);
    });

    it('asks the server for the entries that match, and keeps nothing', async () => {
      const found = await served.loader.search(query([]));

      expect(found).toStrictEqual({ ids: [ContentEntry.parse(common).id], total: 1 });
      expect(served.delivery.requests).toStrictEqual(['search']);
    });

    it('passes the kinds on', async () => {
      const found = await served.loader.search(query([ContentKind.Ancestry]));

      expect(found).toStrictEqual({ ids: [], total: 0 });
    });

    it('fails when the server cannot be reached', async () => {
      served.delivery.offline = true;

      await expect(served.loader.search(query([]))).rejects.toThrow('Failed to fetch');
    });
  });

  describe('list and facets', () => {
    let served: Loaded;

    beforeEach(() => {
      served = load(store);
    });

    it('lists the entries the server keeps, a page at a time, and keeps nothing', async () => {
      const page = await served.loader.list(ContentListQuery.parse({ limit: '1' }));

      expect(page.entries.map(({ name }) => String(name))).toStrictEqual(['common name']);
      expect(page.total).toBe(2);
      expect(served.delivery.requests).toStrictEqual(['list']);
    });

    it('narrows by the filters', async () => {
      const kept = await served.loader.list(ContentListQuery.parse({ filters: rarity('is', 'common') }));
      const excluded = await served.loader.list(ContentListQuery.parse({ filters: rarity('isNot', 'common') }));

      expect([kept.total, excluded.total]).toStrictEqual([2, 0]);
    });

    it('counts the values of a property, leaving its own picks out of what it counts', async () => {
      const counted = await served.loader.facets(
        ContentFacetQuery.parse({ property: 'rarity', filters: rarity('is', 'rare'), kinds: 'language' }),
      );

      expect(counted.items).toStrictEqual([{ value: 'common', count: 1 }]);
    });

    it('fails when the server cannot be reached', async () => {
      served.delivery.offline = true;

      await expect(served.loader.list(ContentListQuery.parse({}))).rejects.toThrow('Failed to fetch');
    });
  });
});
