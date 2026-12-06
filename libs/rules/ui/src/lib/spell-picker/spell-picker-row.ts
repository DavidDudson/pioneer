import type { SpellFacts } from '../properties/spell-facts';

/** The columns a spell picker sorts by; the others show facts to choose by. */
export const SpellPickerColumn = { Name: 'name', Rank: 'rank' } as const;

/** One spell a slot offers: the facts `SPELL_PROPERTIES` read, and whether it can be picked. */
export interface SpellPickerRow extends SpellFacts {
  /** Why the spell can't be picked, already translated; undefined when it can. */
  readonly disabledReason: string | undefined;
}
