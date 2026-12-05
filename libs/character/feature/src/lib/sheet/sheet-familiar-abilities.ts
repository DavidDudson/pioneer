import {
  abilityFrequencies,
  abilityUseKey,
  familiarAbilityContent,
  heldCount,
  pickedFamiliarAbilities,
  picksOf,
} from '@pioneer/character/domain';
import type { Character, CountedMaxima, ResourcesSpent } from '@pioneer/character/domain';
import type { ContentId, ContentRegistry } from '@pioneer/rules/sdk';
import type { FamiliarAbilityUses, FamiliarAbilityView } from '@pioneer/rules/ui';

import { sheetCounted } from './sheet-counted';

/** What the uses are read from: the content, the maxima the build gives and what is spent. */
interface UseSource {
  readonly registry: ContentRegistry;
  readonly counted: CountedMaxima;
  readonly spent: ResourcesSpent;
}

/** What of an ability's uses is left, when its frequency gives it a maximum. */
function usesOf({ registry, counted, spent }: UseSource, id: ContentId): FamiliarAbilityUses | undefined {
  const key = abilityUseKey(id);
  const maximum = counted.uses.get(key);
  const frequency = abilityFrequencies(registry).get(id);

  return maximum === undefined || frequency === undefined
    ? undefined
    : {
        key,
        current: heldCount({ spent: spent.uses, maxima: counted.uses, key }),
        max: maximum.max,
        recharge: frequency.per,
      };
}

/** Familiar abilities before master abilities, each kept in its slot order. */
function masterLast(left: FamiliarAbilityView, right: FamiliarAbilityView): number {
  return Number(left.type === 'master') - Number(right.type === 'master');
}

/**
 * The familiar and master abilities the character's day holds, familiar abilities first, each with its rules text,
 * sources and, for one with a frequency, the uses it has left. An ability no longer in the content is left out.
 */
export function familiarAbilityViews(
  registry: ContentRegistry,
  character: Character,
  spent: ResourcesSpent,
): Array<FamiliarAbilityView> {
  const picked = pickedFamiliarAbilities(picksOf(character.document), familiarAbilityContent(registry));
  const source: UseSource = { registry, counted: sheetCounted(registry, character), spent };
  const entries = registry.packs.flatMap((pack) => pack.otherEntries);

  return picked
    .flatMap(({ id, type }): Array<FamiliarAbilityView> => {
      const entry = entries.find((candidate) => candidate.id === id);

      return entry === undefined
        ? []
        : [{ id, name: entry.name, type, text: entry.description, sources: entry.sources, uses: usesOf(source, id) }];
    })
    .toSorted(masterLast);
}
