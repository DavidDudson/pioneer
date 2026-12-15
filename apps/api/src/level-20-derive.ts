import { characterStatisticInputs, characterStatistics } from '@pioneer/character/domain';
import type { CharacterDocument, SlotContent } from '@pioneer/character/domain';
import type { StatisticResult } from '@pioneer/rules/engine';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import type { Selector } from '@pioneer/rules/sdk';

/**
 * Slots no build can fill yet, by class: Monk's Third Path to Perfection offers
 * nothing, and Commander's eleven tactic choices have no tactics to pick from. Every other slot of every class is
 * filled. The Core Rulebook Cleric's deity has fewer domains than the Domain Initiate picks the build makes, so two of
 * those picks have no domain left to take.
 */
const COMMANDER_UNFILLABLE = 11;

const UNFILLABLE: ReadonlyMap<string, number> = new Map([
  ['core-rulebook/Cleric', 2],
  ['Monk', 1],
  ['Commander', COMMANDER_UNFILLABLE],
]);

/** How many slots of the class `name` no build can fill yet; `book` picks out a legacy class from the remaster one. */
export function unfillableSlots(name: string, book?: string): number {
  return UNFILLABLE.get(`${book}/${name}`) ?? UNFILLABLE.get(name) ?? 0;
}

/** The whole derivation a sheet makes: the statistic inputs from the build and its gear, then every statistic. */
export function deriveSheet(
  registry: ContentRegistry,
  slots: SlotContent,
  document: CharacterDocument,
): ReadonlyMap<Selector, StatisticResult> {
  const inputs = characterStatisticInputs(registry, document, { slots });

  return characterStatistics(document, { registry, slots, inputs, variants: [] });
}

/** The selectors in `statistics` that did not resolve. */
export function failedSelectors(statistics: ReadonlyMap<Selector, StatisticResult>): ReadonlyArray<Selector> {
  return [...statistics].flatMap(([selector, result]) => (result.ok ? [] : [selector]));
}
