import {
  abilityFrequencies,
  abilityUseKey,
  activationUseKey,
  Boundary,
  characterCounted,
  characterGrants,
  characterSpellcasting,
  heldCount,
  itemActivationsOf,
  itemContent,
  itemWands,
  overchargeUseKey,
  pickedFamiliarAbilityIds,
  slotCountKey,
  wandOverchargeKey,
  wandUseKey,
} from '@pioneer/character/domain';
import type {
  ActivationsOf,
  Character,
  CountedMaxima,
  InventoryItemId,
  ResourcesSpent,
  SlotCountKey,
  UseCountKey,
} from '@pioneer/character/domain';
import type { ContentRegistry, SpellPreparation } from '@pioneer/rules/rule-elements';
import type { ActionCost, ContentId, Origin, Slug, SpellRank } from '@pioneer/rules/sdk';

import { sheetSlotContent } from './sheet-slot-content';

/** The spell slots of one rank of an entry or of one of its pools, as the sheet shows them. */
interface SlotView {
  readonly key: SlotCountKey;
  /** The name of the entry that gave the spellcasting; a pool's name follows it when the slots are a pool's. */
  readonly source: string;
  readonly pool: string | undefined;
  readonly rank: SpellRank;
  /** How the entry casts: only a spontaneous entry spends its slots as the sheet tracks them. */
  readonly preparation: SpellPreparation;
  readonly current: number;
  readonly max: number;
}

/** What activating an item spends from the turn: the item's entry and the cost its activation gives, if it gives one. */
interface ActivationCost {
  readonly item: ContentId;
  readonly cost?: ActionCost | undefined;
  readonly upTo?: number | undefined;
}

/** The uses of one feat or action with a frequency, as the sheet shows them. */
export interface UseView {
  readonly key: UseCountKey;
  readonly name: string;
  readonly boundary: Boundary;
  /** Whether this is the one extra use an activation allows beyond its frequency. */
  readonly overcharge: boolean;
  /** What activating the item spends, for the use of an activation; absent for any other use. */
  readonly activation?: ActivationCost | undefined;
  readonly current: number;
  readonly max: number;
  /** The rounds left before the uses come back by themselves, once the first use of a minute-to-hour frequency started its countdown. */
  readonly rounds: number | undefined;
}

/** Every counted resource the character has, with what is held of each. */
export interface CountedViews {
  readonly slots: ReadonlyArray<SlotView>;
  readonly uses: ReadonlyArray<UseView>;
}

/** What the uses of one character are read from. */
interface UseSource {
  readonly counted: CountedMaxima;
  readonly spent: ResourcesSpent;
  readonly activations: ActivationsOf;
}

/** The use to show: the key it is counted under, the name to show it by and whether it is an overcharged one. */
type UseTarget = Pick<UseView, 'key' | 'name' | 'overcharge' | 'activation'>;

/** What is held of the use counted under `key`, if the build or content gives it a maximum. */
function useView({ counted, spent }: UseSource, { key, name, overcharge, activation }: UseTarget): Array<UseView> {
  const maximum = counted.uses.get(key);

  return maximum === undefined
    ? []
    : [
        {
          key,
          name,
          boundary: maximum.boundary,
          overcharge,
          activation,
          current: heldCount({ spent: spent.uses, maxima: counted.uses, key }),
          max: maximum.max,
          rounds: spent.countdowns[key],
        },
      ];
}

/** An activation of one inventory item and the name to show its uses by. */
interface ActivationOnItem {
  readonly item: InventoryItemId;
  readonly entry: ContentId;
  readonly cost: Pick<ActivationCost, 'cost' | 'upTo'>;
  readonly slug: Slug;
  readonly name: string;
}

/** The daily uses of an activation, then its overcharged use if it has one. */
function activationUses(used: UseSource, { item, slug, name, entry, cost }: ActivationOnItem): Array<UseView> {
  const activation: ActivationCost = { item: entry, ...cost };
  const daily = useView(used, { key: activationUseKey(item, slug), name, overcharge: false, activation });
  const overcharged = useView(used, { key: overchargeUseKey(item, slug), name, overcharge: true, activation });

  return [...daily, ...overcharged];
}

/** The uses of each activation with a frequency on the character's items, named by the item and the activation. */
function activationViews(registry: ContentRegistry, character: Character, used: UseSource): Array<UseView> {
  const itemEntries = itemContent(registry);

  return character.document.inventory.items.flatMap((item) =>
    used.activations(item).flatMap(({ slug, name, cost, upTo }) => {
      const itemName = item.name ?? itemEntries.get(item.item)?.name ?? name;
      const label = itemName === name ? name : `${itemName}: ${name}`;

      return activationUses(used, { item: item.id, entry: item.item, slug, name: label, cost: { cost, upTo } });
    }),
  );
}

/** The casts of each wand the character has and its overcharged cast, named by the wand. */
function wandViews(registry: ContentRegistry, character: Character, used: UseSource): Array<UseView> {
  const itemEntries = itemContent(registry);
  const wands = itemWands(registry);

  return character.document.inventory.items.flatMap((item) => {
    if (!wands.has(item.item)) {
      return [];
    }

    const name = item.name ?? itemEntries.get(item.item)?.name ?? item.item;

    return [
      ...useView(used, { key: wandUseKey(item.id), name, overcharge: false }),
      ...useView(used, { key: wandOverchargeKey(item.id), name, overcharge: true }),
    ];
  });
}

/** The most each slot and use of the character holds, as the build and the content give them. */
export function sheetCounted(registry: ContentRegistry, character: Character): CountedMaxima {
  const grants = characterGrants(character.document, sheetSlotContent(registry));
  const { items } = character.document.inventory;

  return characterCounted(grants, abilityFrequencies(registry), {
    items,
    activations: itemActivationsOf(registry),
    wands: itemWands(registry),
    chosen: pickedFamiliarAbilityIds(character.document, registry),
  });
}

/** The slots by entry, pool and rank and the uses by ability, each with what is held after `spent`. */
export function countedViews(registry: ContentRegistry, character: Character, spent: ResourcesSpent): CountedViews {
  const content = sheetSlotContent(registry);
  const grants = characterGrants(character.document, content);
  const activations = itemActivationsOf(registry);
  const counted = sheetCounted(registry, character);
  const nameOf = (origin: Origin): string => content.lookup.entry(origin.entry)?.name ?? origin.entry;

  const slotView = ({ key, source, pool, rank, preparation }: Omit<SlotView, 'current' | 'max'>): SlotView => ({
    key,
    source,
    pool,
    rank,
    preparation,
    current: heldCount({ spent: spent.slots, maxima: counted.slots, key }),
    max: counted.slots.get(key)?.max ?? 0,
  });

  const slots = characterSpellcasting(grants).flatMap((entry) => {
    const source = nameOf(entry.origin);
    const { preparation } = entry;

    const own = entry.slots.ranks.map(({ rank }) =>
      slotView({ key: slotCountKey(entry.slug, undefined, rank), source, pool: undefined, rank, preparation }),
    );

    const pooled = entry.pools.flatMap(({ pool, ranks }) =>
      ranks.map(({ rank }) => slotView({ key: slotCountKey(entry.slug, pool, rank), source, pool, rank, preparation })),
    );

    return [own, pooled].flat();
  });

  const source: UseSource = { counted, spent, activations };

  const abilityUses = grants.items.flatMap(({ entry }) =>
    useView(source, { key: abilityUseKey(entry.id), name: entry.name, overcharge: false }),
  );

  const itemUses = [...activationViews(registry, character, source), ...wandViews(registry, character, source)];

  return { slots, uses: [...abilityUses, ...itemUses] };
}

/**
 * The uses spent of a frequency that only a rest or the player gives back, each with the rounds its countdown has
 * left; a turn, round, daily or session frequency comes back on its own boundary and has no Reset.
 */
export function resettableUses(registry: ContentRegistry, character: Character, spent: ResourcesSpent): Array<UseView> {
  return countedViews(registry, character, spent).uses.filter(
    ({ boundary, current, max }) =>
      (boundary === Boundary.Rest || boundary === Boundary.Manual || boundary === Boundary.PolymorphEffect) &&
      current < max,
  );
}
