import { craftingMaterials, EarnRank, itemContent, ItemQuantity, purchaseCost } from '@pioneer/character/domain';
import type { Character } from '@pioneer/character/domain';
import type { SelectOption } from '@pioneer/frontier';
import { DegreeOfSuccess, Proficiency } from '@pioneer/rules/sdk';
import type { ContentRegistry, CopperValue } from '@pioneer/rules/sdk';

import { formulaRows } from '../sheet-formula-book/sheet-formula-book-rows';

/** Each rank's label. */
export const RANK_MESSAGES: Readonly<Record<EarnRank, string>> = {
  [Proficiency.Trained]: 'character.sheet.crafting.rank.trained',
  [Proficiency.Expert]: 'character.sheet.crafting.rank.expert',
  [Proficiency.Master]: 'character.sheet.crafting.rank.master',
  [Proficiency.Legendary]: 'character.sheet.crafting.rank.legendary',
};

/** Each degree's label. */
export const DEGREE_MESSAGES: Readonly<Record<DegreeOfSuccess, string>> = {
  [DegreeOfSuccess.CriticalSuccess]: 'character.sheet.income.degree.criticalSuccess',
  [DegreeOfSuccess.Success]: 'character.sheet.income.degree.success',
  [DegreeOfSuccess.Failure]: 'character.sheet.income.degree.failure',
  [DegreeOfSuccess.CriticalFailure]: 'character.sheet.income.degree.criticalFailure',
};

const ONE_ITEM = ItemQuantity.parse(1);

/** The items the character can start a project on: every formula in the book that is not archived. */
export function craftableOptions(
  character: Character,
  registry: ContentRegistry | undefined,
): ReadonlyArray<SelectOption<string>> {
  return formulaRows(character, registry).flatMap(({ item, name, archived }) =>
    archived ? [] : [{ value: item, label: name }],
  );
}

/** The raw materials a project on `item` starts with; undefined for an item no loaded pack has. */
export function materialsFor(registry: ContentRegistry, item: string): CopperValue | undefined {
  const entry = [...itemContent(registry).values()].find(({ id }) => id === item);

  return entry === undefined ? undefined : craftingMaterials(purchaseCost(entry.data.price, ONE_ITEM));
}

/** The name of `item`, its id when no loaded pack has it. */
export function itemName(registry: ContentRegistry | undefined, item: string): string {
  const entry = registry === undefined ? undefined : [...itemContent(registry).values()].find(({ id }) => id === item);

  return entry?.name ?? item;
}

/** The ranks that can craft. */
export const CRAFT_RANKS: ReadonlyArray<EarnRank> = Object.values(Proficiency).filter(
  (rank): rank is EarnRank => EarnRank.safeParse(rank).success,
);
