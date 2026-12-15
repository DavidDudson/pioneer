import {
  CORE_CRAFTING_RANKS,
  CORE_EARN_INCOME,
  craftingMaterials,
  earnIncomeDc,
  EarnRank,
  itemContent,
  ItemQuantity,
  purchaseCost,
  rankForLevel,
  rankMeetsLevel,
  TaskLevel,
} from '@pioneer/character/domain';
import type { Character } from '@pioneer/character/domain';
import type { SelectOption } from '@pioneer/frontier';
import type { StatisticValue } from '@pioneer/rules/engine';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { DegreeOfSuccess, EntrySlug, Proficiency } from '@pioneer/rules/sdk';
import type { CopperValue, Dc } from '@pioneer/rules/sdk';
import type { NamedStatistic } from '@pioneer/rules/ui';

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

/** Why a formula is not offered to craft: the item is above the character's level, or needs a higher rank in Crafting. */
export const Withheld = {
  Level: 'level',
  Rank: 'rank',
} as const;

export type Withheld = (typeof Withheld)[keyof typeof Withheld];

/** A formula the Crafting section leaves out, with the reason and what it needs. */
export interface WithheldFormula {
  readonly name: string;
  readonly level: TaskLevel;
  readonly reason: Withheld;
  /** The rank in Crafting the item needs. */
  readonly needs: EarnRank;
}

/** What the section offers: the items to start a project on, and those it leaves out with why. */
export interface CraftingOffer {
  readonly options: ReadonlyArray<SelectOption<string>>;
  readonly withheld: ReadonlyArray<WithheldFormula>;
}

/** Where one formula stands: offered, or withheld with the reason. */
function classify({
  name,
  level,
  rank,
  characterLevel,
}: {
  name: string;
  level: TaskLevel;
  rank: EarnRank | undefined;
  characterLevel: number;
}): WithheldFormula | undefined {
  const needs = rankForLevel(CORE_CRAFTING_RANKS, level);

  if (level > characterLevel) {
    return { name, level, reason: Withheld.Level, needs };
  }

  return rank !== undefined && !rankMeetsLevel(CORE_CRAFTING_RANKS, rank, level)
    ? { name, level, reason: Withheld.Rank, needs }
    : undefined;
}

/**
 * The items the character can start a project on: every formula in the book that is not archived, no higher than the
 * character's level and, once a rank is reported, within the rank it needs. The rest are withheld, each with its reason.
 */
export function craftingOffer(
  character: Character,
  registry: ContentRegistry | undefined,
  rank: EarnRank | undefined,
): CraftingOffer {
  const items = registry === undefined ? undefined : itemContent(registry);

  const rows = formulaRows(character, registry)
    .filter(({ archived }) => !archived)
    .map(({ item, name }) => {
      const level = TaskLevel.safeParse(items?.get(item)?.level ?? 0);

      return {
        item,
        name,
        withheld: level.success
          ? classify({ name, level: level.data, rank, characterLevel: character.document.level })
          : undefined,
      };
    });

  return {
    options: rows.flatMap(({ item, name, withheld }) => (withheld === undefined ? [{ value: item, label: name }] : [])),
    withheld: rows.flatMap(({ withheld }) => (withheld === undefined ? [] : [withheld])),
  };
}

/** How many of `item` a batch holds: more than one for an item sold in batches (10 arrows), else one; undefined for an item no loaded pack has. */
export function batchOf(registry: ContentRegistry, item: string): ItemQuantity | undefined {
  const entry = [...itemContent(registry).values()].find(({ id }) => id === item);

  return entry === undefined ? undefined : ItemQuantity.parse(entry.data.price?.per ?? ONE_ITEM);
}

/** The raw materials a project on `quantity` of `item` starts with; undefined for an item no loaded pack has. */
export function materialsFor(registry: ContentRegistry, item: string, quantity: ItemQuantity): CopperValue | undefined {
  const entry = [...itemContent(registry).values()].find(({ id }) => id === item);

  return entry === undefined ? undefined : craftingMaterials(purchaseCost(entry.data.price, quantity));
}

/** The name of `item`, its id when no loaded pack has it. */
export function itemName(registry: ContentRegistry | undefined, item: string): string {
  const entry = registry === undefined ? undefined : [...itemContent(registry).values()].find(({ id }) => id === item);

  return entry?.name ?? item;
}

/** The slug of the Crafting skill's statistic. */
const CRAFTING_STATISTIC = EntrySlug.parse('statistic:crafting');

/** The Crafting skill among the sheet's skills: its rank when trained or better, and what the engine derived for it. */
export interface CraftingSkill {
  readonly name: string;
  readonly rank: EarnRank;
  readonly statistic: StatisticValue;
}

/** The character's Crafting skill, undefined while it is untrained or not derived. */
export function craftingSkillOf(skills: ReadonlyArray<NamedStatistic> | undefined): CraftingSkill | undefined {
  const skill = skills?.find(({ slug }) => slug === CRAFTING_STATISTIC);
  const rank = EarnRank.safeParse(skill?.rank);

  return skill !== undefined && skill.result.ok && rank.success
    ? { name: skill.name, rank: rank.data, statistic: skill.result }
    : undefined;
}

/** The DC of a Crafting check for an item of `level`: the DC of that level in the income table. */
export function craftingDc(level: TaskLevel): Dc {
  return earnIncomeDc(CORE_EARN_INCOME, level);
}
