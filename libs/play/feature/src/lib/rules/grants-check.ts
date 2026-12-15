import { resolveGrants } from '@pioneer/rules/grants';
import type {
  ChoiceSlot,
  ConditionalGrant,
  ContentLookup,
  GrantedItem,
  GrantEntry,
  GrantResolution,
} from '@pioneer/rules/grants';
import { kindOf } from '@pioneer/rules/predicate';
import type { NamespaceTable, PredicateSummary } from '@pioneer/rules/predicate';
import { RuleElement, RuleElementKey } from '@pioneer/rules/rule-elements';
import {
  ContentId,
  contentId,
  ContentKind,
  ContentKindSchema,
  ContentText,
  entrySlug,
  Level,
  NamespaceKind,
  OriginHopKind,
  PackId,
  RollOption,
  Slug,
  SourceRef,
} from '@pioneer/rules/sdk';
import type { OriginHop } from '@pioneer/rules/sdk';
import type { MessageDescriptor, ValueOf } from '@pioneer/shared/kernel';
import * as z from 'zod';

import { choiceRow, choiceSlugsToIds, parsePicks } from './grant-choices';
import type { ChoiceRow, PicksParse, SlugTable } from './grant-choices';
import { parseRoots } from './grant-roots';
import type { EntrySlugs, RootsParse } from './grant-roots';
import { parseToggles, toggleRow } from './grant-toggles';
import type { ToggleRow, TogglesParse } from './grant-toggles';
import { parseFacts } from './predicate-verdict';
import type { FactsParse } from './predicate-verdict';
import { CheckStatus, readJson } from './rules-check';
import type { JsonProblem, JsonRead } from './rules-check';

/**
 * Entries typed into the playground live in a made-up pack, named by their slug's name alone (`bravery`): the picks
 * syntax (`fighter:0=bravery`) reads a colon, and names are unique across kinds there.
 */
const PLAYGROUND_PACK = PackId.parse('playground');
const PLAYGROUND_PAGE = SourceRef.parse({ kind: 'book', book: 'player-core', page: 1 });

/** Ids are opaque to grants, so a playground entry's is filed under one kind whatever its own. */
const idOfSlug = (slug: Slug): ContentId =>
  ContentId.parse(contentId(PLAYGROUND_PACK, entrySlug(ContentKind.ClassFeature, slug)));

/** A `GrantItem` that names its entry by slug, which stored content never does; read as the id it stands for. */
const GrantBySlug = z.looseObject({
  key: z.literal(RuleElementKey.GrantItem),
  item: Slug.transform((slug) => idOfSlug(slug)),
});

/** A rule element as the playground takes it: a `GrantItem` may name its entry by slug; stored content always uses the id. */
const PlaygroundRule = z.preprocess((value) => {
  const grant = GrantBySlug.safeParse(value);

  return grant.success ? grant.data : value;
}, RuleElement);

/**
 * An entry as the playground takes it: a slug, a name and its rule elements; a kind (a class feature unless it says)
 * and its own roll options (`trait:fighter`, `level:1`) for `ChoiceSet` queries to filter on.
 */
const PlaygroundEntry = z.strictObject({
  slug: Slug,
  name: ContentText,
  kind: ContentKindSchema.default(ContentKind.ClassFeature),
  rollOptions: z.array(RollOption).default([]),
  rules: z.array(PlaygroundRule),
});

type PlaygroundEntry = z.output<typeof PlaygroundEntry>;

const PlaygroundEntries = z.array(PlaygroundEntry);

/** An entry in a result, with the entries whose grants led to it, outermost first. */
interface GrantRow {
  readonly name: string;
  readonly via: ReadonlyArray<string>;
}

interface ConditionalRow extends GrantRow {
  readonly summary: PredicateSummary;
}

interface GrantErrorRow {
  readonly error: MessageDescriptor;
  readonly via: ReadonlyArray<string>;
}

export const GrantsStatus = { Valid: CheckStatus.Valid, Problems: 'problems', Pending: 'pending' } as const;

export type GrantsStatus = ValueOf<typeof GrantsStatus>;

/** What the grants tool reads: four texts and the level. */
export interface GrantsTexts {
  readonly entries: string;
  /** Root slugs, one per line, a condition's with its value if it has one: `frightened 2`. */
  readonly roots: string;
  /** Picks, one `entry:rule = value` per line. */
  readonly picks: string;
  /** Toggles, one `entry:rule = on`, `off` or a suboption per line. */
  readonly toggles: string;
  /** Roll options, one per line, shared with the verdict and statistics tools; only situational ones are read. */
  readonly facts: string;
  readonly level: number;
}

export type GrantsCheck =
  /** The core rules pack's roll option namespaces have not loaded yet, so nothing resolves. */
  | { readonly status: typeof GrantsStatus.Pending }
  | {
      readonly status: typeof GrantsStatus.Valid;
      readonly items: ReadonlyArray<GrantRow>;
      readonly duplicates: ReadonlyArray<GrantRow>;
      readonly conditional: ReadonlyArray<ConditionalRow>;
      readonly open: ReadonlyArray<ChoiceRow>;
      readonly answered: ReadonlyArray<ChoiceRow>;
      readonly toggles: ReadonlyArray<ToggleRow>;
      /** Every roll option the set derives, level included. */
      readonly rollOptions: ReadonlyArray<string>;
      readonly errors: ReadonlyArray<GrantErrorRow>;
    }
  /** Some text does not read; each problem is undefined or empty when its text is fine. */
  | {
      readonly status: typeof GrantsStatus.Problems;
      readonly entries: JsonProblem | undefined;
      /** The 1-based root lines that are not slugs, or give a value to anything but a condition. */
      readonly rootLines: ReadonlyArray<number>;
      readonly pickLines: ReadonlyArray<number>;
      readonly toggleLines: ReadonlyArray<number>;
      readonly factLines: ReadonlyArray<number>;
      /** Whether the level is outside what a level can be. */
      readonly badLevel: boolean;
    };

/** The slugs of `entries`, each standing for its id. */
function slugTable(entries: ReadonlyArray<PlaygroundEntry>): SlugTable {
  const slugs = new Map(entries.map((entry) => [idOfSlug(entry.slug), entry.slug]));
  const known = new Set(slugs.values());

  return { idOf: idOfSlug, slugOf: (id) => slugs.get(id), has: (slug) => known.has(slug) };
}

function entryOf({ slug, name, kind, rollOptions, rules }: PlaygroundEntry, table: SlugTable): GrantEntry {
  const converted = rules.map((rule) => choiceSlugsToIds(rule, table));

  return { id: idOfSlug(slug), kind, slug, name, rules: converted, sources: [PLAYGROUND_PAGE], rollOptions };
}

function lookupOf(content: ReadonlyArray<GrantEntry>): ContentLookup {
  const byId = new Map(content.map((entry) => [entry.id, entry]));
  const byKind = Map.groupBy(content, (entry) => entry.kind);

  return {
    entry: (id: ContentId): GrantEntry | undefined => byId.get(id),
    ofKind: (kind: ContentKind): ReadonlyArray<GrantEntry> => byKind.get(kind) ?? [],
  };
}

/** Names the granting entries along `hops`, falling back to the id for one that is missing. */
function viaOf(hops: ReadonlyArray<OriginHop>, names: ReadonlyMap<ContentId, string>): Array<string> {
  return hops.flatMap((hop) => (hop.kind === OriginHopKind.Grant ? [names.get(hop.by) ?? hop.by] : []));
}

function rowsOf(resolution: GrantResolution, names: ReadonlyMap<ContentId, string>, table: SlugTable): GrantsCheck {
  const row = ({ entry, origin }: GrantedItem | ConditionalGrant): GrantRow => ({
    name: entry.name,
    via: viaOf(origin.hops, names),
  });

  const choice = (slot: ChoiceSlot): ChoiceRow =>
    choiceRow(slot, {
      entryName: names.get(slot.origin.entry) ?? slot.origin.entry,
      via: viaOf(slot.origin.hops, names),
      table,
    });

  return {
    status: GrantsStatus.Valid,
    items: resolution.items.map(row),
    duplicates: resolution.duplicates.map(row),
    conditional: resolution.conditional.map((grant) => ({ ...row(grant), summary: grant.summary })),
    open: resolution.open.map(choice),
    answered: resolution.answered.map(choice),
    toggles: resolution.toggles.map((toggle) => toggleRow(toggle, table)),
    rollOptions: resolution.rollOptions.map(String),
    errors: resolution.errors.map(({ error, hops }) => ({ error, via: viaOf(hops, names) })),
  };
}

/**
 * Whether a typed roll option is about the moment. The level field and the entries set the character's own facts
 * (`self:level:5`, `feature:bravery`), so typing one in the shared box must not put it on the character.
 */
function isSituational(option: RollOption, namespaces: NamespaceTable): boolean {
  return kindOf(option, namespaces) === NamespaceKind.Situational;
}

/** The line texts and the level, each read; the level is undefined when it is not one. */
interface ReadTexts {
  readonly roots: RootsParse;
  readonly picks: PicksParse;
  readonly toggles: TogglesParse;
  readonly facts: FactsParse;
  readonly level: Level | undefined;
}

/** The slugs of `entries`, and which of them are conditions. */
function entrySlugs(entries: ReadonlyArray<PlaygroundEntry>): EntrySlugs {
  const conditions = entries
    .values()
    .filter((entry) => entry.kind === ContentKind.Condition)
    .map((entry) => entry.slug)
    .toArray();

  return { table: slugTable(entries), conditions: new Set(conditions) };
}

function readTexts(texts: GrantsTexts, slugs: EntrySlugs): ReadTexts {
  const level = Level.safeParse(texts.level);

  return {
    roots: parseRoots(texts.roots, slugs),
    picks: parsePicks(texts.picks, slugs.table),
    toggles: parseToggles(texts.toggles, slugs.table),
    facts: parseFacts(texts.facts),
    level: level.success ? level.data : undefined,
  };
}

/** Each text's problem, for texts some of which do not read. */
function problemsOf(
  entries: JsonRead<Array<PlaygroundEntry>>,
  { roots, picks, toggles, facts, level }: ReadTexts,
): GrantsCheck {
  return {
    status: GrantsStatus.Problems,
    entries: entries.status === CheckStatus.Valid ? undefined : entries,
    rootLines: roots.bad,
    pickLines: picks.bad,
    toggleLines: toggles.bad,
    factLines: 'lines' in facts ? facts.lines : [],
    badLevel: level === undefined,
  };
}

/**
 * Read the entries as JSON, the roots, picks, toggles and roll options as lines, then resolve every grant from the
 * roots down at the level given, until the facts the set derives settle, reading roll options with `namespaces`. Never
 * throws.
 */
export function checkGrants(texts: GrantsTexts, namespaces: NamespaceTable): GrantsCheck {
  const entries = readJson(PlaygroundEntries, texts.entries);
  const slugs = entrySlugs(entries.status === CheckStatus.Valid ? entries.value : []);
  const read = readTexts(texts, slugs);
  const { roots, picks, toggles, facts, level } = read;
  const badLines = [roots.bad, picks.bad, toggles.bad].some((bad) => bad.length > 0);

  if (entries.status !== CheckStatus.Valid || level === undefined || 'lines' in facts || badLines) {
    return problemsOf(entries, read);
  }

  const content = entries.value.map((entry) => entryOf(entry, slugs.table));
  const names = new Map(content.map((entry) => [entry.id, String(entry.name)]));

  const resolution = resolveGrants({
    roots: roots.roots,
    lookup: lookupOf(content),
    level,
    situation: facts.options.filter((option) => isSituational(option, namespaces)),
    picks: picks.picks,
    toggles: toggles.toggles,
    rootSlots: [],
    namespaces,
  });

  return rowsOf(resolution, names, slugs.table);
}
