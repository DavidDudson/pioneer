import type { DeityFacts } from '../properties/deity-facts';

/** The columns a deity picker sorts by; the others show facts to choose by. */
export const DeityPickerColumn = { Name: 'name' } as const;

/** One deity a slot offers: the facts `DEITY_PROPERTIES` read, and whether it can be picked. */
export interface DeityPickerRow extends DeityFacts {
  /** Why the deity can't be picked, already translated; undefined when it can. */
  readonly disabledReason: string | undefined;
}
