import { signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { liveCompanionKinds, presentCompanionKinds, supportingSpecies } from '@pioneer/character/domain';
import type { Companion, CompanionsPlay } from '@pioneer/character/domain';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import type { CompanionKind, ContentId } from '@pioneer/rules/sdk';

/** What the sheet's slot content reads of the character's companions (ADR-0079). */
export interface CompanionReads {
  /** The kinds the character has a live companion of. */
  readonly companions: ReadonlyArray<CompanionKind>;
  /** The kinds of those that are with it and active. */
  readonly present: ReadonlyArray<CompanionKind>;
  /** The species of the animal companions whose Support Benefit is in play until the master's next turn. */
  readonly supporting: ReadonlyArray<ContentId>;
}

/** The reads of a character with no companions, or of a registry nothing has set. */
export const NO_COMPANION_READS: CompanionReads = { companions: [], present: [], supporting: [] };

/**
 * The companions in force by registry. The browser builds a registry per section and the companions change under it
 * (a status, a Support), so they ride with it as a signal: what reads the slot content tracks them.
 */
const IN_FORCE = new WeakMap<ContentRegistry, WritableSignal<CompanionReads>>();

/** Whether two lists hold the same items in the same order. */
function sameItems(left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean {
  return left.length === right.length && left.every((item, index) => item === right[index]);
}

/** Whether two reads say the same, so a play edit that changes nothing here wakes nothing. */
function sameReads(left: CompanionReads, right: CompanionReads): boolean {
  return (
    sameItems(left.companions, right.companions) &&
    sameItems(left.present, right.present) &&
    sameItems(left.supporting, right.supporting)
  );
}

/** The reads of `companions` over the play state `play`. */
export function companionReadsOf(companions: ReadonlyArray<Companion>, play: CompanionsPlay): CompanionReads {
  return {
    companions: liveCompanionKinds(companions),
    present: presentCompanionKinds(companions, play),
    supporting: supportingSpecies(companions, play),
  };
}

/** Records the companions in force for the registry's character. */
export function putCompanionsInForce(registry: ContentRegistry, reads: CompanionReads): void {
  const held = IN_FORCE.get(registry);

  if (held === undefined) {
    IN_FORCE.set(registry, signal(reads, { equal: sameReads }));

    return;
  }

  held.set(reads);
}

/** The companions in force for the registry's character, read reactively; none for a registry nothing was recorded on. */
export function companionsInForce(registry: ContentRegistry): CompanionReads {
  const held = IN_FORCE.get(registry);

  if (held === undefined) {
    // Recorded later: the first write creates the signal, so create it now for readers to track.
    const created = signal(NO_COMPANION_READS, { equal: sameReads });
    IN_FORCE.set(registry, created);

    return created();
  }

  return held();
}
