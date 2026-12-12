import {
  abilityFrequencies,
  abilityUseKey,
  familiarAbilityContent,
  heldCount,
  pickedFamiliarAbilities,
  picksOf,
} from '@pioneer/character/domain';
import type { Character, CountedMaxima, ResourcesSpent } from '@pioneer/character/domain';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { EntrySlug, FamiliarAbilityType } from '@pioneer/rules/sdk';
import type { ContentId } from '@pioneer/rules/sdk';
import type {
  FamiliarAbilityThrough,
  FamiliarAbilityUses,
  FamiliarAbilityView,
  FamiliarCardSense,
} from '@pioneer/rules/ui';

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

/** What the abilities are read against: the content, the character and what it has spent. */
interface AbilityReads {
  readonly registry: ContentRegistry;
  readonly character: Character;
  readonly spent: ResourcesSpent;
}

/** The character's familiar: master abilities show only while it is active, labelled by its name. */
interface PresentFamiliar {
  readonly name: string;
  readonly active: boolean;
  /** What the familiar senses with, which Share Senses lends its master. */
  readonly senses: ReadonlyArray<FamiliarCardSense>;
  /** The ability a familiar morsel gave it: a familiar ability held beside the day's picks. */
  readonly fed?: ContentId | undefined;
}

const SHARE_SENSES = EntrySlug.parse('action:share-senses');
const SPELL_DELIVERY = EntrySlug.parse('action:spell-delivery');

/** What an ability does through the familiar: Share Senses lends its senses, Spell Delivery carries a touch spell. */
function throughOf(slug: EntrySlug, familiar: PresentFamiliar): FamiliarAbilityThrough | undefined {
  if (slug === SHARE_SENSES) {
    return { kind: 'senses', senses: familiar.senses };
  }

  return slug === SPELL_DELIVERY ? { kind: 'delivery' } : undefined;
}

/** Familiar abilities before master abilities, each kept in its slot order. */
function masterLast(left: FamiliarAbilityView, right: FamiliarAbilityView): number {
  return Number(left.type === FamiliarAbilityType.Master) - Number(right.type === FamiliarAbilityType.Master);
}

/**
 * The familiar and master abilities the character's day holds, familiar abilities first, each with its rules text,
 * sources and, for one with a frequency, the uses it has left. An ability no longer in the content is left out.
 */
export function familiarAbilityViews(
  { registry, character, spent }: AbilityReads,
  familiar: PresentFamiliar,
): Array<FamiliarAbilityView> {
  const picked = pickedFamiliarAbilities(picksOf(character.document), familiarAbilityContent(registry));
  const source: UseSource = { registry, counted: sheetCounted(registry, character), spent };
  const entries = registry.packs.flatMap((pack) => pack.otherEntries);

  const held =
    familiar.fed === undefined || picked.some(({ id }) => id === familiar.fed)
      ? picked
      : [...picked, { id: familiar.fed, type: FamiliarAbilityType.Familiar }];

  return held
    .flatMap(({ id, type }): Array<FamiliarAbilityView> => {
      const entry = entries.find((candidate) => candidate.id === id);
      const master = type === FamiliarAbilityType.Master;

      return entry === undefined || (master && !familiar.active)
        ? []
        : [
            {
              id,
              name: entry.name,
              type,
              text: entry.description,
              sources: entry.sources,
              source: master ? familiar.name : undefined,
              through: master ? throughOf(entry.slug, familiar) : undefined,
              uses: usesOf(source, id),
            },
          ];
    })
    .toSorted(masterLast);
}
