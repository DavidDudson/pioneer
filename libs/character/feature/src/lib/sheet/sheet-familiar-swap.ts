import { familiarAbilityContent, VERSATILE_FORM, versatileFormSwaps } from '@pioneer/character/domain';
import type { Character, ResourcesSpent, SlotContent } from '@pioneer/character/domain';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import type { FamiliarKind } from '@pioneer/rules/sdk';
import type { FamiliarSwapView } from '@pioneer/rules/ui';

import { familiarAbilityViews } from './sheet-familiar-abilities';

/** What Versatile Form offers the sheet today. */
export interface FamiliarSwapRead {
  /** The abilities it can change, none while it is not offered. */
  readonly swaps: ReadonlyArray<FamiliarSwapView>;
  /** The day's change is used already. */
  readonly spent: boolean;
  /** The key the change is spent under; undefined while it is not offered. */
  readonly use: string | undefined;
}

const NOTHING: FamiliarSwapRead = { swaps: [], spent: false, use: undefined };

/**
 * What Versatile Form offers: the abilities it can change, to what a daily pick offers, and whether the day's change
 * is used (its use count, which daily preparations give back). Nothing without a use count to spend, so a change is
 * never free of the once-a-day limit.
 */
export function familiarSwapRead(
  reads: { readonly registry: ContentRegistry; readonly character: Character; readonly spent: ResourcesSpent },
  content: SlotContent,
  kind: FamiliarKind | undefined,
): FamiliarSwapRead {
  const swaps = versatileFormSwaps(reads.character.document, content, kind);
  const id = familiarAbilityContent(reads.registry).bySlug(VERSATILE_FORM)?.id;

  const uses = familiarAbilityViews(reads, { name: '', active: true, senses: [] }).find((view) => view.id === id)?.uses;

  if (swaps.length === 0 || uses === undefined) {
    return NOTHING;
  }

  return {
    swaps: swaps.map(({ slot }) => ({
      slot: slot.key,
      name: String(slot.pick?.name),
      rows: slot.options.map(({ id: option, name }) => ({ id: option, name: String(name), disabledReason: undefined })),
    })),
    spent: uses.current <= 0,
    use: uses.key,
  };
}
