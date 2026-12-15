import { characterGrants, characterSpellcasting } from '@pioneer/character/domain';
import type { Character } from '@pioneer/character/domain';
import { statisticContent } from '@pioneer/rules/engine';
import type { StatisticResult } from '@pioneer/rules/engine';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { Selector } from '@pioneer/rules/sdk';
import type { Origin } from '@pioneer/rules/sdk';
import type { NamedStatistic, SlotPoolLine, SpellcastingEntryLine } from '@pioneer/rules/ui';

import { sheetSlotContent } from './sheet-slot-content';
import { sheetDerivation } from './sheet-statistics';

/** The statistic families each spellcasting entry derives, in the order the sheet lists them. */
const FAMILIES: ReadonlyArray<Selector> = ['spell-attack', 'spell-dc'].map((family) => Selector.parse(family));

/**
 * A character's spellcasting entries, each with its spell attack and spell DC from the engine, named by the family that
 * applies (the last pack's definition), its slots and pools, and the name of the entry that gave it. The statistics are
 * the sheet's one derivation's (`sheetDerivation`). A family no registered pack defines is left out; without a
 * proficiency bonus table nothing can be derived, so there are no entries to show either.
 */
export function sheetSpellcasting(
  registry: ContentRegistry,
  character: Character,
): ReadonlyArray<SpellcastingEntryLine> {
  const content = statisticContent(registry);

  if (content === undefined) {
    return [];
  }

  const slots = sheetSlotContent(registry);
  const entries = characterSpellcasting(characterGrants(character.document, slots));
  const results = entries.length === 0 ? new Map<Selector, StatisticResult>() : sheetDerivation(registry, character);
  const nameOf = (origin: Origin): string => slots.lookup.entry(origin.entry)?.name ?? origin.entry;

  return entries.map(({ slug, tradition, preparation, origin, slots: own, pools }) => ({
    key: slug,
    tradition,
    preparation,
    source: nameOf(origin),
    slots: own,
    pools: pools.map((pool): SlotPoolLine => ({ key: pool.pool, source: nameOf(pool.origin), slots: pool })),
    statistics: FAMILIES.flatMap((family): Array<NamedStatistic> => {
      const result = results.get(Selector.parse(`${family}:${slug}`));
      const definition = registry.statisticsFor(family).at(-1)?.definition;

      return result === undefined || definition === undefined
        ? []
        : [{ name: definition.name, kind: definition.kind, result }];
    }),
  }));
}
