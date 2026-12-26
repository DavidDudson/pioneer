import { characterSlots, featSlots, slotCandidates, SlotStatus } from '@pioneer/character/domain';
import type { Generated, SlotContent } from '@pioneer/character/domain';

import { unfillableSlots } from './level-20-derive';

/**
 * Slots a generated character leaves open on top of the ones no build can fill: the generator can pick a feat whose
 * choice it cannot fill yet (a Rogue's Terrain Stalker and Specialty Crafting, or the Signature Weapon of an Alchemist
 * and a Fighter, which wants a weapon the build does not own), which the level 20 build avoids.
 */
const GENERATED_UNFILLABLE: ReadonlyMap<string, number> = new Map([
  ['Alchemist', 1],
  ['Fighter', 1],
  ['Rogue', 2],
]);

/**
 * The slots left open that something could fill. A feat slot whose every feat with known-met prerequisites is taken
 * elsewhere stays open by design: a feat whose prerequisites the builder can't read is never picked.
 */
function fillable(result: Generated, content: SlotContent): ReadonlyArray<string> {
  const { document } = result.character;
  const slots = characterSlots(document, content);
  const feats = featSlots(document, content);

  return result.unfilled.filter((key) => {
    const slot = slots.find((each) => each.key === key);

    return (
      slot === undefined ||
      !feats.some((feat) => feat.key === key) ||
      slotCandidates(document, content, slot).length > 0
    );
  });
}

/** What is wrong with a generated character: slots read invalid, and more open than no build can fill yet. */
export function characterProblems(
  result: Generated,
  content: SlotContent,
  className: string | undefined,
): ReadonlyArray<string> {
  const slots = characterSlots(result.character.document, content);
  const invalid = slots.filter((slot) => slot.status === SlotStatus.Invalid).map((slot) => `invalid ${slot.key}`);
  const allowed = className === undefined ? 0 : unfillableSlots(className) + (GENERATED_UNFILLABLE.get(className) ?? 0);
  const unfilled = fillable(result, content);
  const open = unfilled.length > allowed ? unfilled.map((key) => `open ${key}`) : [];

  return [...invalid, ...open];
}
