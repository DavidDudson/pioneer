import type { ValueOf } from '@pioneer/shared/kernel';
import * as z from 'zod';

import type { EntrySlug } from './content-id';

/** Which of the two lists a familiar ability is picked from (Player Core pg. 212). */
export const FamiliarAbilityType = { Familiar: 'familiar', Master: 'master' } as const;

export type FamiliarAbilityType = ValueOf<typeof FamiliarAbilityType>;

/**
 * An action's `familiarAbility`: it is picked each day from the familiar's or the master's abilities. A familiar
 * ability mostly changes the familiar; a master ability changes the master or the magic between them.
 */
export const FamiliarAbilityData = z.strictObject({ type: z.enum(FamiliarAbilityType) });

export type FamiliarAbilityData = z.infer<typeof FamiliarAbilityData>;

/**
 * The master abilities, by slug. Foundry files both lists under the `familiar` category and has no master flag, so
 * the importer reads this curated list (docs/architecture/familiars.md, "Familiar and master abilities in content").
 * Every other ability of that category is a familiar ability.
 */
const MASTER_ABILITY_SLUGS: ReadonlySet<string> = new Set([
  'action:cantrip-connection',
  'action:extra-alchemy',
  'action:extra-reagents',
  'action:extra-vial',
  'action:familiar-focus',
  'action:focused-rejuvenation',
  'action:innate-surge',
  'action:item-delivery',
  'action:lifelink',
  'action:recall-familiar',
  'action:restorative-familiar',
  'action:share-senses',
  'action:spell-battery',
  'action:spell-delivery',
]);

/** The list the action `slug` is picked from; call it for an action of the `familiar` category. */
export function familiarAbilityOf(slug: EntrySlug): FamiliarAbilityData {
  return { type: MASTER_ABILITY_SLUGS.has(slug) ? FamiliarAbilityType.Master : FamiliarAbilityType.Familiar };
}
