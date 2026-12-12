import { TestBed } from '@angular/core/testing';
import { ContentLoader } from '@pioneer/rules/data-access';
import type { ContentEntry, ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentId, contentId, ContentKind, EntrySlug, PackId, SpellRank, Trait } from '@pioneer/rules/sdk';
import type { SpellData } from '@pioneer/rules/sdk';
import type { EntryPreviews, PreviewRanks } from '@pioneer/rules/ui';
import { beforeAll, describe, expect, it } from 'vitest';

import {
  PREBUILD_TIMEOUT,
  prebuildServerStateTesting,
  provideServerStateTesting,
} from '../testing/provide-server-state-testing';
import { cutTo } from '../testing/test-packs';
import { INVENTORY_CONTENT_KINDS } from './inventory/sheet-inventory';
import { sheetEntryPreview, sheetEntryPreviews, sheetFetchingPreviews } from './sheet-entry-previews';
import { SheetSidePanelState } from './sheet-side-panel/sheet-side-panel-state';

type SpellEntry = Extract<ContentEntry, { readonly kind: typeof ContentKind.Spell }>;

interface SpellPreview {
  readonly rank: SpellRank;
  readonly ranks: PreviewRanks | undefined;
}

const FEAT_PACKS = cutTo([ContentKind.Feat]);

async function featRegistry(): Promise<ContentRegistry> {
  TestBed.configureTestingModule({ providers: provideServerStateTesting([], FEAT_PACKS) });

  return TestBed.inject(ContentLoader).registry([ContentKind.Feat]);
}

describe(sheetEntryPreview, () => {
  // Loads and bundles the packs once, outside every test's timeout.
  beforeAll(async () => {
    await prebuildServerStateTesting([], FEAT_PACKS);
  }, PREBUILD_TIMEOUT);

  it('previews a loaded feat with its name, traits, description and sources', async () => {
    const registry = await featRegistry();
    const feat = registry.packs.flatMap((pack) => pack.otherEntries).find((entry) => entry.kind === ContentKind.Feat);

    expect(feat).toBeDefined();
    expect(sheetEntryPreview(registry, ContentId.parse(feat?.id))).toMatchObject({
      name: feat?.name,
      traits: feat?.traits,
      summary: feat?.description,
      sources: feat?.sources,
    });
  });

  it('has no preview for an entry the registry does not hold, or while it loads', async () => {
    const registry = await featRegistry();
    const missing = ContentId.parse(contentId(PackId.parse('player-core'), EntrySlug.parse('feat:no-such-feat')));

    expect(sheetEntryPreview(registry, missing)).toBeUndefined();
    expect(sheetEntryPreview(undefined, missing)).toBeUndefined();
  });
});

describe('previews of the kinds the spell and item rows show', () => {
  const KINDS = [
    ContentKind.Spell,
    ContentKind.Kit,
    ...INVENTORY_CONTENT_KINDS.filter((kind) => kind !== ContentKind.Rune),
  ];

  const PACKS = cutTo(KINDS);

  beforeAll(async () => {
    await prebuildServerStateTesting([], PACKS);
  }, PREBUILD_TIMEOUT);

  it.each(KINDS)('previews a loaded %s entry', async (kind) => {
    TestBed.configureTestingModule({ providers: provideServerStateTesting([], PACKS) });
    const registry = await TestBed.inject(ContentLoader).registry([kind]);
    const entry = registry.packs.flatMap((pack) => pack.otherEntries).find((each) => each.kind === kind);

    expect(entry).toBeDefined();
    expect(sheetEntryPreview(registry, ContentId.parse(entry?.id))).toMatchObject({ name: entry?.name });
  });
});

const CANTRIP = Trait.parse('cantrip');

/** The first spell in `registry` that `wanted` accepts: its own rank, and the ranks its preview offers. */
function spellPreview(registry: ContentRegistry, wanted: (entry: SpellEntry) => boolean): SpellPreview {
  for (const entry of registry.packs.flatMap((pack) => pack.otherEntries)) {
    if (entry.kind === ContentKind.Spell && wanted(entry)) {
      return { rank: entry.data.rank, ranks: sheetEntryPreview(registry, entry.id)?.ranks };
    }
  }

  throw new Error('No such spell in the packs');
}

/** A spell that is no cantrip and grows its damage by the rank it is cast at. */
function isHeightenedDamage({ traits, data }: SpellEntry): boolean {
  return !traits.includes(CANTRIP) && data.heightening?.type === 'interval' && data.damage.length > 0;
}

/** The damage of `ranks` cast at `rank`. */
function damageAt(ranks: PreviewRanks | undefined, rank: number): SpellData['damage'] | undefined {
  return ranks?.cast(SpellRank.parse(rank)).damage;
}

describe('previews of a spell', () => {
  const PACKS = cutTo([ContentKind.Spell]);

  async function spells(): Promise<ContentRegistry> {
    TestBed.configureTestingModule({ providers: provideServerStateTesting([], PACKS) });

    return TestBed.inject(ContentLoader).registry([ContentKind.Spell]);
  }

  beforeAll(async () => {
    await prebuildServerStateTesting([], PACKS);
  }, PREBUILD_TIMEOUT);

  it('offers the ranks from its own up, heightened', async () => {
    const registry = await spells();
    const { rank, ranks } = spellPreview(registry, isHeightenedDamage);

    expect(ranks?.from).toBe(rank);
    expect(damageAt(ranks, rank + 2)).not.toStrictEqual(damageAt(ranks, rank));
  });

  it('offers a cantrip no ranks', async () => {
    const registry = await spells();
    const { ranks } = spellPreview(registry, ({ traits }) => traits.includes(CANTRIP));

    expect(ranks).toBeUndefined();
  });
});

/** The registry a spec loads late. */
interface HeldRegistry {
  registry?: ContentRegistry;
}

describe(sheetEntryPreviews, () => {
  it('previews through the registry as it is loaded', async () => {
    const registry = await featRegistry();
    const feat = registry.packs.flatMap((pack) => pack.otherEntries).find((entry) => entry.kind === ContentKind.Feat);
    const held: HeldRegistry = {};
    const previews = sheetEntryPreviews(() => held.registry);
    const id = ContentId.parse(feat?.id);

    expect(previews.preview(id)).toBeUndefined();
    held.registry = registry;
    expect(previews.preview(id)?.name).toBe(feat?.name);
  });
});

/** A loader that keeps the kinds it was asked for and answers with each outcome in turn, the last one for good. */
class FakeRegistryLoader {
  public readonly requests: Array<ReadonlyArray<ContentKind>> = [];
  private readonly outcomes: ReadonlyArray<ContentRegistry | Error>;
  private answered = 0;

  public constructor(...outcomes: ReadonlyArray<ContentRegistry | Error>) {
    this.outcomes = outcomes;
  }

  public async registry(kinds: ReadonlyArray<ContentKind>): Promise<ContentRegistry> {
    this.requests.push(kinds);
    const outcome = this.outcomes[Math.min(this.answered, this.outcomes.length - 1)];
    this.answered += 1;

    if (outcome === undefined || outcome instanceof Error) {
      throw outcome ?? new Error('no outcome');
    }

    return outcome;
  }
}

function fetching(
  loader: FakeRegistryLoader,
  held: () => ContentRegistry | undefined = () => undefined,
  sidePanel?: SheetSidePanelState,
): EntryPreviews {
  // The registry came from a module of its own; the loader here is a fake.
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [
      { provide: ContentLoader, useValue: loader },
      ...(sidePanel === undefined ? [] : [{ provide: SheetSidePanelState, useValue: sidePanel }]),
    ],
  });

  return TestBed.runInInjectionContext(() => sheetFetchingPreviews(held, () => undefined));
}

function firstFeat(registry: ContentRegistry): ContentId {
  const feat = registry.packs.flatMap((pack) => pack.otherEntries).find((entry) => entry.kind === ContentKind.Feat);

  return ContentId.parse(feat?.id);
}

describe(sheetFetchingPreviews, () => {
  it('loads only the named kinds, once for concurrent calls', async () => {
    const registry = await featRegistry();
    const id = firstFeat(registry);
    const loader = new FakeRegistryLoader(registry);
    const previews = fetching(loader);

    const [first, second] = await Promise.all([previews.load?.(id), previews.load?.(id)]);

    expect(loader.requests).toHaveLength(1);
    expect(loader.requests[0]).not.toContain(ContentKind.Feat);
    expect(first?.name).toBe(second?.name);
    expect(first).toBeDefined();
  });

  it('retries after a rejection', async () => {
    const registry = await featRegistry();
    const id = firstFeat(registry);
    const loader = new FakeRegistryLoader(new Error('offline'), registry);
    const previews = fetching(loader);

    await expect(previews.load?.(id)).rejects.toThrow('offline');
    const preview = await previews.load?.(id);
    expect(preview?.name).toBeDefined();
    expect(loader.requests).toHaveLength(2);
  });

  it('has no preview for an id the bundles do not hold', async () => {
    const registry = await featRegistry();
    const missing = ContentId.parse(contentId(PackId.parse('player-core'), EntrySlug.parse('feat:no-such-feat')));
    const previews = fetching(new FakeRegistryLoader(registry));

    await expect(previews.load?.(missing)).resolves.toBeUndefined();
  });

  it('links to an entry it fetched, as to one the sheet holds, and to none it does not know', async () => {
    const registry = await featRegistry();
    const id = firstFeat(registry);
    const missing = ContentId.parse(contentId(PackId.parse('player-core'), EntrySlug.parse('feat:no-such-feat')));
    const previews = fetching(new FakeRegistryLoader(registry));

    expect(previews.target?.(id)).toBeUndefined();
    await previews.load?.(id);
    expect(previews.target?.(id)).toBeDefined();
    expect(previews.target?.(missing)).toBeUndefined();
  });

  it('opens an entry in the side panel once the panel has loaded, on the page it is on', async () => {
    const registry = await featRegistry();
    const id = firstFeat(registry);
    const slug = registry.packs.flatMap((pack) => pack.otherEntries).find((entry) => entry.id === id)?.slug;
    const sidePanel = new SheetSidePanelState();

    const previews = fetching(new FakeRegistryLoader(registry), () => registry, sidePanel);

    expect(previews.panel?.(id)).toBeUndefined();
    sidePanel.panel.set(SheetSidePanelState);
    expect(previews.panel?.(id)).toStrictEqual({ to: ['/'], queryParams: { drawer: 'open', se: slug } });
  });

  it('opens nothing in a side panel the app does not provide', async () => {
    const registry = await featRegistry();

    const previews = fetching(new FakeRegistryLoader(registry), () => registry);

    expect(previews.panel?.(firstFeat(registry))).toBeUndefined();
  });
});
