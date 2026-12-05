import { attributeModifiers, Encumbrance, inventoryBulk, itemContent } from '@pioneer/character/domain';
import type { Character, SlotContent } from '@pioneer/character/domain';
import { Attribute } from '@pioneer/rules/sdk';
import type { ContentRegistry, VariantRuleEntry } from '@pioneer/rules/sdk';

/** The slug of the variant rule that turns encumbrance off. */
const NO_ENCUMBRANCE_SLUG = 'variant-rule:no-encumbrance';

/**
 * The No Encumbrance variant rule an import of gear heavier than the character may carry unencumbered needs, from the
 * loaded packs. Pathbuilder does not track Bulk, so the build it exports is never Encumbered; the variant keeps the
 * import from adding Clumsy 1 over how its gear was carried. Undefined for gear within the limit, or content that
 * doesn't define the variant.
 */
export function noEncumbranceVariant(
  character: Character,
  registry: ContentRegistry,
  slots: SlotContent,
): VariantRuleEntry | undefined {
  const strength = attributeModifiers(character.document, slots.boosts).get(Attribute.Strength);
  const { encumbrance } = inventoryBulk(character.document.inventory, itemContent(registry), strength);

  return encumbrance === Encumbrance.Unencumbered
    ? undefined
    : registry.variantRules().find(({ definition }) => definition.slug === NO_ENCUMBRANCE_SLUG);
}
