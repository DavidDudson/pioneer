import { characterEffects } from '@pioneer/character/domain';
import type { Character } from '@pioneer/character/domain';
import { EffectChange, EffectStatusKind } from '@pioneer/rules/engine';
import type {
  ActorTraitsEffect,
  AdjustStrikeEffect,
  EffectLine,
  EffectMode,
  StrikeEffect,
} from '@pioneer/rules/engine';
import type { ContentEntry, ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentId, ContentKind, ContentLevel, Selector, Trait } from '@pioneer/rules/sdk';
import type { SpellRank } from '@pioneer/rules/sdk';
import type { PreviewEffect } from '@pioneer/rules/ui';

import { traitNames } from './sheet-build';
import { sheetEntryNames } from './sheet-entry-names';
import { sheetSources } from './sheet-sources';

/** The name of the statistic a line changes; none for a line that changes none (a defence, a sense). */
function statisticName(registry: ContentRegistry, line: EffectLine): string | undefined {
  if (line.change !== 'bonus' && line.change !== 'penalty' && line.change !== 'set') {
    return undefined;
  }

  return registry.statisticsFor(line.selector).at(-1)?.definition.name ?? line.selector;
}

/** Sense names already read, by registry: a registry's packs never change once loaded. */
const SENSE_NAMES = new WeakMap<ContentRegistry, ReadonlyMap<ContentId, string>>();

/** Each sense's name, by its entry in the sense vocabulary. */
function senseNames(registry: ContentRegistry): ReadonlyMap<ContentId, string> {
  const read =
    SENSE_NAMES.get(registry) ??
    new Map(
      registry.packs
        .flatMap((pack) => pack.otherEntries)
        .filter((entry) => entry.kind === ContentKind.Sense)
        .map((entry) => [ContentId.parse(entry.id), entry.name] as const),
    );

  SENSE_NAMES.set(registry, read);

  return read;
}

/** The names of the traits a Strike has, or an adjustment of Strikes adds or removes. */
function strikeNames(
  registry: ContentRegistry,
  line: StrikeEffect | AdjustStrikeEffect,
): Pick<PreviewEffect, 'traits'> {
  const names = traitNames(registry);

  if (line.change === 'strike') {
    return { traits: line.traits.map((trait) => names.get(trait) ?? trait) };
  }

  const trait = Trait.safeParse(line.value);

  return line.property === 'traits' && trait.success ? { traits: [names.get(trait.data) ?? trait.data] } : {};
}

/** The names of the traits a character gains and loses. */
function actorTraitNames(registry: ContentRegistry, line: ActorTraitsEffect): Pick<PreviewEffect, 'added' | 'removed'> {
  const traits = traitNames(registry);
  const named = (list: ReadonlyArray<Trait>): Array<string> => list.map((trait) => traits.get(trait) ?? trait);

  return { added: named(line.added), removed: named(line.removed) };
}

/** The names a line words with: its sense's, its weakness or resistance's exception traits, an actor traits' traits. */
function namesOf(
  registry: ContentRegistry,
  line: EffectLine,
): Pick<PreviewEffect, 'sense' | 'exceptions' | 'added' | 'removed' | 'traits'> {
  if (line.change === EffectChange.ActorTraits) {
    return actorTraitNames(registry, line);
  }

  if (line.change === 'sense') {
    const name = senseNames(registry).get(line.sense);

    return name === undefined ? {} : { sense: name };
  }

  if (line.change === 'strike' || line.change === 'adjust-strike') {
    return strikeNames(registry, line);
  }

  if ((line.change === 'weakness' || line.change === 'resistance') && line.exceptions.length > 0) {
    const traits = traitNames(registry);

    return { exceptions: line.exceptions.map((exception) => traits.get(Trait.parse(exception)) ?? exception) };
  }

  return {};
}

/**
 * The names of the entries whose adjustments changed a bonus or penalty that counts or may, each once, in the order they ran.
 * `names` reads the registry on first use, so a list with no adjusted line never builds it.
 */
function adjusterNames(
  names: () => ReadonlyMap<ContentId, string>,
  line: EffectLine,
): Pick<PreviewEffect, 'adjusters'> {
  if (
    (line.change !== 'bonus' && line.change !== 'penalty') ||
    line.adjustedBy.length === 0 ||
    (line.status.kind !== EffectStatusKind.Applied && line.status.kind !== EffectStatusKind.Conditional)
  ) {
    return {};
  }

  const known = names();

  const adjusters = line.adjustedBy.map((id) => {
    const [entry = id] = id.split('#');
    const parsed = ContentId.safeParse(entry);

    return (parsed.success ? known.get(parsed.data) : undefined) ?? entry;
  });

  return { adjusters: [...new Set(adjusters)] };
}

/** The names of the statistics a roll element reaches, where the registry has one by that selector; else as written. */
function targetNames(registry: ContentRegistry, line: EffectLine): Pick<PreviewEffect, 'targets'> {
  if (!('targets' in line)) {
    return {};
  }

  return {
    targets: line.targets.map((target) => {
      const selector = Selector.safeParse(target);
      const name = selector.success ? registry.statisticsFor(selector.data).at(-1)?.definition.name : undefined;

      return name ?? target.replaceAll('-', ' ');
    }),
  };
}

/** `line` with its statistic's name, and the names it is worded with. */
function previewEffect(
  registry: ContentRegistry,
  line: EffectLine,
  entryNames: () => ReadonlyMap<ContentId, string>,
): PreviewEffect {
  return {
    statistic: statisticName(registry, line),
    line,
    ...namesOf(registry, line),
    ...adjusterNames(entryNames, line),
    ...targetNames(registry, line),
  };
}

/** The entry names, read from the registry the first time a line needs them. */
interface KeptNames {
  names: ReadonlyMap<ContentId, string> | undefined;
}

/** The sheet's entry names, with `entry`'s own: a fetched entry may be absent from the registry yet adjust itself. */
function entryNamesWith(registry: ContentRegistry, entry: ContentEntry): ReadonlyMap<ContentId, string> {
  const names = new Map(sheetEntryNames(registry));

  if (!names.has(entry.id)) {
    names.set(entry.id, entry.name);
  }

  return names;
}

/** The entry whose effects are asked for, and whether it is in play or would be. */
export interface EntryEffectsRequest {
  readonly entry: ContentEntry;
  readonly mode: EffectMode;
  /** The rank a spell is cast at, which its rules read as their level; undefined for an entry that is no spell. */
  readonly rank?: SpellRank | undefined;
}

/**
 * What `entry` does to `character`, or would if taken, equipped, cast or gained, as the engine summarises it from the
 * rules the sheet derives its statistics from, so each line is what the breakdown shows. `registry` is the one the
 * sheet derives from; `entry` may come from elsewhere (a fetched bundle).
 */
export function sheetEntryEffects(
  registry: ContentRegistry,
  character: Character,
  { entry, mode, rank }: EntryEffectsRequest,
): ReadonlyArray<PreviewEffect> {
  const level = 'level' in entry ? ContentLevel.safeParse(entry.level).data : undefined;

  const lines = characterEffects(character.document, sheetSources(registry, character), {
    entry: { id: entry.id, rules: entry.rules, sources: [...entry.sources], level, rank },
    mode,
  });

  const kept: KeptNames = { names: undefined };

  const names = (): ReadonlyMap<ContentId, string> => (kept.names ??= entryNamesWith(registry, entry));

  return lines.map((line) => previewEffect(registry, line, names));
}
