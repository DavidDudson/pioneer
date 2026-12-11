import type { ContentId } from './content-id';
import type { ContentRegistry } from './content-registry';
import { SourceKind } from './source-ref';
import type { ContentEntry } from './typed-content-entry';

/** An entry that names others it replaces: the part of a `ContentEntry` supersession reads. */
export type SupersedingEntry = Pick<ContentEntry, 'id' | 'sources' | 'supersedes'>;

/** An official entry that more than one homebrew entry replaces: reported, never guessed between. */
export interface SupersessionConflict {
  readonly target: ContentId;
  /** The entries that each name `target`, in the order they were given. */
  readonly replacers: ReadonlyArray<ContentId>;
}

/** What homebrew entries replace, for one set of packs in force (one character's or one campaign's). */
export interface Supersession {
  /** The entry that finally stands in for `id` after following the chain, or undefined when nothing replaces it. */
  readonly replacementFor: (id: ContentId) => ContentId | undefined;
  /** Whether a picker should leave `id` out because a homebrew entry replaces it. A held pick of it still resolves. */
  readonly isReplaced: (id: ContentId) => boolean;
  /** Entries named by two or more different homebrew entries; none of them is replaced. */
  readonly conflicts: ReadonlyArray<SupersessionConflict>;
  /** Chains that loop back on themselves, each from its first id round to the id that repeats; none of them is replaced. */
  readonly cycles: ReadonlyArray<ReadonlyArray<ContentId>>;
}

/** Whether the entry is homebrew; only those replace anything, so a remaster entry's own `supersedes` is left alone. */
function isHomebrew({ sources }: SupersedingEntry): boolean {
  return sources.some((source) => source.kind === SourceKind.Homebrew);
}

/** Each replaced id with the distinct entries that name it, in the order they were given. */
function replacersByTarget(entries: ReadonlyArray<SupersedingEntry>): ReadonlyMap<ContentId, ReadonlyArray<ContentId>> {
  const byTarget = new Map<ContentId, Array<ContentId>>();

  for (const entry of entries) {
    for (const target of isHomebrew(entry) ? (entry.supersedes ?? []) : []) {
      const named = byTarget.get(target) ?? [];

      if (!named.includes(entry.id)) {
        byTarget.set(target, [...named, entry.id]);
      }
    }
  }

  return byTarget;
}

/** The single entry that replaces `id`, or undefined when none or several do. */
function onlyReplacer(
  id: ContentId,
  byTarget: ReadonlyMap<ContentId, ReadonlyArray<ContentId>>,
): ContentId | undefined {
  const named = byTarget.get(id);

  return named?.length === 1 ? named[0] : undefined;
}

/** The chain from `start` through single replacers: where it ended, and the loop it ran into, if any. */
interface Walk {
  readonly end: ContentId;
  readonly loop?: ReadonlyArray<ContentId>;
}

function walk(start: ContentId, byTarget: ReadonlyMap<ContentId, ReadonlyArray<ContentId>>): Walk {
  const path: Array<ContentId> = [start];
  let current = start;
  let next = onlyReplacer(current, byTarget);

  while (next !== undefined) {
    if (path.includes(next)) {
      return { end: current, loop: [...path, next] };
    }

    path.push(next);
    current = next;
    next = onlyReplacer(current, byTarget);
  }

  return { end: current };
}

/** The entries named by more than one homebrew entry. */
function conflictsIn(byTarget: ReadonlyMap<ContentId, ReadonlyArray<ContentId>>): ReadonlyArray<SupersessionConflict> {
  return [...byTarget].flatMap(([target, replacers]) => (replacers.length > 1 ? [{ target, replacers }] : []));
}

/** Each loop is found from every id on it; keep the first found of each. */
function distinctLoops(loops: ReadonlyArray<ReadonlyArray<ContentId>>): ReadonlyArray<ReadonlyArray<ContentId>> {
  const kept: Array<ReadonlyArray<ContentId>> = [];

  for (const loop of loops) {
    const members = new Set(loop);

    const repeated = kept.some((other) => {
      const present = new Set(other);

      return present.size === members.size && [...members].every((id) => present.has(id));
    });

    if (!repeated) {
      kept.push(loop);
    }
  }

  return kept;
}

/**
 * Works out what the homebrew `entries` replace. A homebrew entry's `supersedes` hides the entries it names, for
 * whoever has its pack in force: hand this the entries of one character's or campaign's registry, so everyone else
 * sees the official entries unchanged. Chains are followed to the last entry. Two homebrew entries naming one entry
 * are a conflict, and a loop is a cycle; both are reported and replace nothing. Stored ids are never rewritten.
 */
export function resolveSupersession(entries: ReadonlyArray<SupersedingEntry>): Supersession {
  const byTarget = replacersByTarget(entries);
  const walks = [...byTarget.keys()].map((target) => ({ target, found: walk(target, byTarget) }));
  const loops = walks.flatMap(({ found }) => (found.loop === undefined ? [] : [found.loop]));
  const looping = new Set(loops.flat());

  const replaced = new Map<ContentId, ContentId>(
    walks.flatMap(({ target, found }) =>
      found.loop === undefined && found.end !== target && !looping.has(target) ? [[target, found.end]] : [],
    ),
  );

  return {
    replacementFor: (id) => replaced.get(id),
    isReplaced: (id) => replaced.has(id),
    conflicts: conflictsIn(byTarget),
    cycles: distinctLoops(loops),
  };
}

/** What the homebrew entries of the packs `registry` holds replace. A registry holds one character's or campaign's packs. */
export function supersessionOf(registry: ContentRegistry): Supersession {
  return resolveSupersession(registry.packs.flatMap((pack) => pack.otherEntries));
}
