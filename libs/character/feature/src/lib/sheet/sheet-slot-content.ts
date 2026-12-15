import { equippedRulesWithVariants, slotContent, withCompanions, withSupporting } from '@pioneer/character/domain';
import type { Character, CharacterDocument, ItemContent, SlotContent } from '@pioneer/character/domain';
import { NO_MODIFIERS } from '@pioneer/rules/engine';
import type { ModifierInputs } from '@pioneer/rules/engine';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { contentKey, EntrySlug, PackId } from '@pioneer/rules/sdk';

import { companionsInForce, NO_COMPANION_READS } from '../data/registry-companions';
import type { CompanionReads } from '../data/registry-companions';
import { variantsInForce } from '../data/registry-variants';

/** Slot content by registry: a loaded registry never changes, so its reads (and their resolved grants) are shared. */
const CONTENT = new WeakMap<ContentRegistry, SlotContent>();

/** The slot content read for the companions it was last built over, by registry. */
const WITH_COMPANIONS = new WeakMap<ContentRegistry, { reads: CompanionReads; content: SlotContent }>();

/**
 * The slot content of a loaded registry, built once, so the sheet's skill reads share resolved grants. It holds the
 * second class's slot while the Dual Class variant is in force for the registry's character. It is read for the
 * character's companions: those live, those present and active, and the species supporting (ADR-0079), which a read in
 * a computed tracks.
 */
export function sheetSlotContent(registry: ContentRegistry): SlotContent {
  const content = CONTENT.get(registry) ?? slotContent(registry, variantsInForce(registry));
  CONTENT.set(registry, content);
  const reads = companionsInForce(registry);

  if (reads === NO_COMPANION_READS) {
    return content;
  }

  const held = WITH_COMPANIONS.get(registry);

  if (held?.reads === reads) {
    return held.content;
  }

  const read = withSupporting(withCompanions(content, reads.companions, reads.present), reads.supporting);
  WITH_COMPANIONS.set(registry, { reads, content: read });

  return read;
}

/** The core rules pack's Automatic Bonus Progression, which replaces the bonuses of magic items with level ones. */
const AUTOMATIC_BONUS_PROGRESSION = contentKey(
  PackId.parse('core-rules'),
  EntrySlug.parse('variant-rule:automatic-bonus-progression'),
);

/** Whether Automatic Bonus Progression is in force for the registry's character. */
export function sheetHasAutomaticBonusProgression(registry: ContentRegistry): boolean {
  return variantsInForce(registry).some(({ key }) => key === AUTOMATIC_BONUS_PROGRESSION);
}

/** The rules in play for the character `selected` reads: its gear's, with those of the variant rules in force ahead. */
export function sheetEquippedRules(
  registry: ContentRegistry,
  items: ItemContent,
  selected: () => Character | undefined,
): () => ModifierInputs {
  const built = new WeakMap<CharacterDocument, ModifierInputs>();

  return (): ModifierInputs => {
    const character = selected();

    if (character === undefined) {
      return NO_MODIFIERS;
    }

    const { document } = character;

    const rules =
      built.get(document) ??
      equippedRulesWithVariants(document, items, {
        slots: sheetSlotContent(registry),
        variants: variantsInForce(registry),
      });

    built.set(document, rules);

    return rules;
  };
}
