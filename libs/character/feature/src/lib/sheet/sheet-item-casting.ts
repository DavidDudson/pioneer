import { rulesInPlay, spellContent } from '@pioneer/character/domain';
import type { Character, EquippedRules } from '@pioneer/character/domain';
import { itemCasting } from '@pioneer/rules/engine';
import type { StatisticResult } from '@pioneer/rules/engine';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import type { ContentId } from '@pioneer/rules/sdk';
import type { ValueOf } from '@pioneer/shared/kernel';

import { sheetSources } from './sheet-sources';
import { sheetDerivation } from './sheet-statistics';

/** The statistic an item spell is cast through, and what it comes to: the check's bonus and the DC. */
export interface ItemCastingFigures {
  readonly name: string;
  readonly attack: number;
  readonly dc: number;
}

/** The kinds of item a spell is cast from. */
export const CastCategory = { Scroll: 'scroll', Wand: 'wand', Staff: 'staff' } as const;

export type CastCategory = ValueOf<typeof CastCategory>;

/** The item a spell is cast from, as an `itemCasting` predicate reads it: `category:scroll`. */
export interface CastFrom {
  readonly spell: ContentId;
  readonly category: CastCategory;
}

/** Looks up what the character casts item spells through; undefined for a spell no special statistic takes. */
export type ItemCastingLookup = (from: CastFrom) => ItemCastingFigures | undefined;

const totalOf = (result: StatisticResult | undefined): number | undefined =>
  result?.ok === true ? result.total : undefined;

/**
 * For the spells of the items a character carries, the special statistic they are cast through (`itemCasting`) with its
 * attack and DC from the sheet's derivation. Nothing is derived until a spell is looked up, and a character with no
 * such statistic costs the rules in play only.
 */
export function sheetItemCasting(registry: ContentRegistry, character: Character): ItemCastingLookup {
  const spells = spellContent(registry);
  let rules: EquippedRules | undefined = undefined;

  return ({ spell, category }) => {
    rules ??= rulesInPlay(character.document, sheetSources(registry, character));
    const option = spells.anySpell(spell);

    const through =
      option === undefined
        ? undefined
        : itemCasting(rules, {
            traditions: option.traditions,
            item: [`category:${category}`],
            spell: option.traits.map((trait) => `trait:${trait}`),
          });

    if (through === undefined) {
      return undefined;
    }

    const results = sheetDerivation(registry, character);
    const attack = totalOf(results.get(through.check));
    const dc = totalOf(results.get(through.dc));

    return attack === undefined || dc === undefined ? undefined : { name: through.name, attack, dc };
  };
}
