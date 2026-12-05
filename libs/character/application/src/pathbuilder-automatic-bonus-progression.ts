import type { PathbuilderImport } from '@pioneer/interop/pathbuilder';
import type { ContentRegistry, VariantRuleEntry } from '@pioneer/rules/sdk';

/** The slug of the variant rule that grants the bonuses in place of items. */
const AUTOMATIC_BONUS_PROGRESSION_SLUG = 'variant-rule:automatic-bonus-progression';

/** The type Pathbuilder gives the bonuses Automatic Bonus Progression grants. */
const POTENCY_BONUS = 'potency bonus';

/**
 * The Automatic Bonus Progression variant rule an export needs, from the loaded packs: one whose bonus mods list a
 * "Potency Bonus". The variant gives those bonuses by level, so the import keeps no modifier for them. Undefined for
 * an export without any, or content that doesn't define the variant.
 */
export function automaticBonusProgressionVariant(
  value: PathbuilderImport,
  registry: ContentRegistry,
): VariantRuleEntry | undefined {
  const progressing = Object.values(value.reported.mods).some((byType) =>
    Object.keys(byType).some((type) => type.toLowerCase() === POTENCY_BONUS),
  );

  return progressing
    ? registry.variantRules().find((entry) => entry.definition.slug === AUTOMATIC_BONUS_PROGRESSION_SLUG)
    : undefined;
}
