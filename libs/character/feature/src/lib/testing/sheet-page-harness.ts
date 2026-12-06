/** Merisiel's sheet in a routed page, for the sheet page specs. */
import { ApplicationRef } from '@angular/core';
import type { Provider } from '@angular/core';
import { DeferBlockState, TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CharacterId, CORE_RULE_LIMITS, SheetMode } from '@pioneer/character/domain';
import { frontierMessages } from '@pioneer/frontier';
import type { PackContentsLoader } from '@pioneer/rules/elements';
import { contentId, EntrySlug, PackId } from '@pioneer/rules/sdk';
import { provideI18n } from '@pioneer/shared/web';
import { QueryClient } from '@tanstack/angular-query-experimental';
import { beforeAll, expect, onTestFinished, vi } from 'vitest';

import type { JsonObject } from './json-fixture';
import {
  PREBUILD_TIMEOUT,
  prebuildServerStateTesting,
  provideServerStateTesting,
} from './provide-server-state-testing';
import { answerCompanionsRead, answerItemApprovalsRead } from './rule-limit-reads-testing';
import { ruleLimitSettingsOf } from './rule-limit-settings-testing';
import { answerSheetBundle, NO_CHARACTER_PACKS, NO_VARIANT_RULES, playOf } from './sheet-reads-testing';
import { SHEET_TEST_ROUTES } from './sheet-routes-testing';

/**
 * Loads the sheet page's chunk (the page, the engine and the tabs under it) before the first test of each spec file.
 * The route imports it lazily, and the first import takes seconds, which landed in whichever test ran first and
 * pushed it past its own timeout on a loaded machine.
 */
beforeAll(async () => {
  await import('../sheet/character-sheet-page/character-sheet-page.component');
}, PREBUILD_TIMEOUT);

/** How long a sheet may take to open: its registries build from the official packs, slow on a busy CI runner. */
const SHEET_OPEN_TIMEOUT = 45_000;

/** How often a read waited for is tried again, in ms: the default 50 ms, chained over a page's reads, was most of an open. */
const POLL_INTERVAL = 5;

export const id = CharacterId.parse('0d9f7c1e-3b7a-4c55-9d1f-2a8f2b9c6e10');

export const HUMAN = contentId(PackId.parse('player-core'), EntrySlug.parse('ancestry:human'));

export const MERISIEL = {
  id,
  version: 1,
  ownerId: '8f6d2c1a-0b3e-4f5a-9c7d-1e2f3a4b5c6d',
  name: 'Merisiel',
  build: {
    choices: {
      ancestry: contentId(PackId.parse('player-core'), EntrySlug.parse('ancestry:elf')),
      'boost:1:ancestry:2': 'con',
      'boost:1:free:0': 'dex',
      'boost:1:free:1': 'con',
      'boost:1:free:2': 'wis',
      'flaw:1:ancestry:0': 'int',
    },
  },
  level: 1,
  createdAt: '2026-10-07T10:00:00.000Z',
  updatedAt: '2026-10-07T10:00:00.000Z',
};

const ELF = contentId(PackId.parse('player-core'), EntrySlug.parse('ancestry:elf'));

/**
 * The slots the server read for Merisiel: a filled ancestry, a planned boost, a boost it no longer offers and a
 * voluntary flaw.
 */
const MERISIEL_SLOTS = [
  {
    status: 'filled',
    key: 'ancestry',
    subject: { kind: 'root', content: 'ancestry' },
    selection: ELF,
    selectionName: 'Elf',
  },
  { status: 'open', key: 'background', subject: { kind: 'root', content: 'background' } },
  {
    status: 'invalid',
    key: 'boost:1:ancestry:2',
    subject: { kind: 'boost', source: 'ancestry', level: 1 },
    selection: 'con',
    reason: { key: 'rules.choices.invalid.notOffered' },
  },
  {
    status: 'planned',
    key: 'boost:5:free:0',
    subject: { kind: 'boost', source: 'free', level: 5 },
    level: 5,
    selection: 'str',
  },
  { status: 'planned', key: 'boost:5:free:1', subject: { kind: 'boost', source: 'free', level: 5 }, level: 5 },
  { status: 'filled', key: 'flaw:1:ancestry:0', subject: { kind: 'flaw' }, selection: 'int' },
];

/** A sheet's languages before an ancestry grants any: none known, none to add. */
const NO_LANGUAGES = { known: [], open: 0 } as const;

function sheetOf(
  character: JsonObject,
  { slots = MERISIEL_SLOTS, languages = NO_LANGUAGES, deity, authors }: SheetOptions = {},
): JsonObject {
  const sheet = { character, slots, languages };
  const withDeity = deity === undefined ? sheet : { ...sheet, deity };

  return authors === undefined ? withDeity : { ...withDeity, authors };
}

/** Opens a sheet at the character's own address, with no tab named. */
export const NO_TAB = 'none';

/** What else a sheet opens with: the slots the server read, and the content packs served. */
export interface SheetOptions {
  readonly slots?: ReadonlyArray<JsonObject>;
  /** The languages the server read; none by default. */
  readonly languages?: JsonObject;
  /** The deity the server read; none by default. */
  readonly deity?: JsonObject;
  /** The names of the users who authored the character's overrides; none by default. */
  readonly authors?: ReadonlyArray<JsonObject>;
  readonly packs?: ReadonlyArray<PackContentsLoader>;
  /** The tab to open, Plan by default; `NO_TAB` opens the character's own address, which opens the last tab. */
  readonly tab?: SheetMode | typeof NO_TAB;
  /** The section of the tab to open, by its path; a tab builds only the section it shows, the first by default. */
  readonly section?: string;
  /** The play state the server read; undamaged, at revision 1, by default. */
  readonly play?: JsonObject;
  /** The sections where the server has the user showing grant-only feats; none by default. */
  readonly featDisplay?: JsonObject;
  /** The packs the server has the character using; only the owner's choice of none by default. */
  readonly characterPacks?: JsonObject;
  /** The variant rules the server has the character using; none, for its owner to change, by default. */
  readonly characterVariantRules?: JsonObject;
  readonly ruleLimitSettings?: JsonObject;
  /** What the server has the character using that its campaign has not enabled; nothing by default. */
  readonly unenabledContent?: JsonObject;
  readonly providers?: ReadonlyArray<Provider>;
}

/** What a character in no campaign uses that no campaign has enabled: nothing. */
const NO_UNENABLED = { variantRules: [], packs: [], items: [] };

export { answerItemApprovalsRead } from './rule-limit-reads-testing';

export { answerSheetBundle, playOf } from './sheet-reads-testing';

/** The server's answer to an edit of Merisiel: her sheet, and the picks the edit cleared. */
export function patchedOf(
  character: JsonObject,
  slots: ReadonlyArray<JsonObject>,
  cleared: ReadonlyArray<JsonObject> = [],
): JsonObject {
  return { character, slots, cleared, languages: NO_LANGUAGES };
}

export function present<TValue>(value: TValue | null | undefined): TValue {
  if (value === null || value === undefined) {
    throw new Error('Expected element to be rendered');
  }

  return value;
}

function sheetUrl(tab: SheetMode | typeof NO_TAB = SheetMode.Plan, section?: string): string {
  if (tab === NO_TAB) {
    return `/characters/${id}`;
  }

  return section === undefined ? `/characters/${id}/${tab}` : `/characters/${id}/${tab}/${section}`;
}

/** The harness behind each sheet `openSheet` rendered, by its root. */
const HARNESSES = new WeakMap<HTMLElement, RouterTestingHarness>();

export interface OpenSheet {
  readonly harness: RouterTestingHarness;
  readonly root: HTMLElement;
}

/** The sheet bundle the server answers a character's owner with: the sheet, and every read the stores would make. */
function bundleOf(character: JsonObject, options: SheetOptions): JsonObject {
  return {
    sheet: sheetOf(character, options),
    ruleLimits: CORE_RULE_LIMITS,
    play: options.play ?? playOf(0, 0),
    featDisplay: options.featDisplay ?? { showGrantOnly: [] },
    // Every tab reads the character's packs: the content registry waits for them to build over the right ones.
    packs: options.characterPacks ?? NO_CHARACTER_PACKS,
    variantRules: options.characterVariantRules ?? NO_VARIANT_RULES,
    ruleLimitSettings: options.ruleLimitSettings ?? ruleLimitSettingsOf(),
    unenabled: options.unenabledContent ?? NO_UNENABLED,
  };
}

/** Answers the sheet's read of its character with the bundle, and the panels' reads of what the bundle leaves out. */
async function answerReads(character: JsonObject, options: SheetOptions): Promise<void> {
  await answerSheetBundle(bundleOf(character, options));

  // Plan (the rule-breaking warning) and the Exploration inventory read what the campaign approved; Encounter and Downtime don't, and neither does an Exploration section that is not the inventory, which builds nothing of it.
  const readsApprovals =
    options.tab === undefined ||
    options.tab === SheetMode.Plan ||
    (options.tab === SheetMode.Exploration && options.section === 'inventory');

  if (readsApprovals) {
    await answerItemApprovalsRead();
  }

  // The Encounter tab and the Downtime rest section ask for the companions: whether there is a familiar to list, or a dead one to replace.
  const readsCompanions =
    options.tab === SheetMode.Encounter ||
    (options.tab === SheetMode.Downtime && (options.section === undefined || options.section === 'rest'));

  if (readsCompanions) {
    await answerCompanionsRead();
  }
}

/** The page defers its form, last roll and drawers until the browser is idle, which a spec cannot time: render them now. */
async function withDeferredRendered(opened: OpenSheet): Promise<OpenSheet> {
  const deferred = await opened.harness.fixture.getDeferBlocks();
  await Promise.all(deferred.map(async (block) => block.render(DeferBlockState.Complete)));
  await TestBed.inject(ApplicationRef).whenStable();

  return opened;
}

/**
 * Opens Merisiel's sheet (or `character`'s) at a tab in the document, so focus can move, and waits until it has loaded.
 * The tab it last had is never answered, so opening a tab never remembers it.
 */
export async function openSheet(character: JsonObject = MERISIEL, options: SheetOptions = {}): Promise<OpenSheet> {
  await prebuildServerStateTesting([], options.packs);
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'characters', children: SHEET_TEST_ROUTES }], withComponentInputBinding()),
      ...provideServerStateTesting([], options.packs),
      provideI18n({ en: async () => frontierMessages }),
      ...(options.providers ?? []),
    ],
  });
  const harness = await RouterTestingHarness.create(sheetUrl(options.tab, options.section));
  const host: unknown = harness.fixture.nativeElement;

  if (!(host instanceof HTMLElement)) {
    throw new TypeError('Expected the harness to render an element');
  }

  document.body.append(host);
  onTestFinished(() => {
    host.remove();
  });
  await answerReads(character, options);
  const root = present(harness.routeNativeElement);
  await vi.waitFor(
    async () => {
      // Through the application, not `harness.detectChanges()`, so render hooks (roving focus) run as in the app.
      await TestBed.inject(ApplicationRef).whenStable();
      expect(root.textContent).toContain('Merisiel');
      // The content registries build once the packs are known; a spec holding an element before then holds a placeholder.
      expect(TestBed.inject(QueryClient).isFetching({ queryKey: ['content'] })).toBe(0);
    },
    { timeout: SHEET_OPEN_TIMEOUT, interval: POLL_INTERVAL },
  );

  return remembered(await withDeferredRendered({ harness, root }));
}

/** `opened`, with its harness findable by its root. */
function remembered(opened: OpenSheet): OpenSheet {
  HARNESSES.set(opened.root, opened.harness);

  return opened;
}

/** The harness that rendered `root`, for a spec that reaches a component the page rendered. */
export function harnessOf(root: HTMLElement): RouterTestingHarness {
  const harness = HARNESSES.get(root);

  if (harness === undefined) {
    throw new Error('Expected a root that openSheet rendered');
  }

  return harness;
}

/** Opens a sheet as `openSheet` does. */
export type SheetOpener = (character?: JsonObject, options?: SheetOptions) => Promise<OpenSheet>;

/** `openSheet` at `tab` unless told otherwise, for a spec whose sections are on one tab. */
export function openerAt(tab: SheetMode, section?: string): SheetOpener {
  return async (character = MERISIEL, options = {}) => {
    const defaults: SheetOptions = section === undefined ? { tab } : { tab, section };

    return openSheet(character, { ...defaults, ...options });
  };
}
