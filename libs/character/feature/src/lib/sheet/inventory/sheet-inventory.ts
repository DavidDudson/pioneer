import {
  activeState,
  CarryState,
  ContainerEffect,
  containerLoad,
  hasRunes,
  INVENTORY_KINDS,
  inventoryViolations,
  isContainer,
  isSpecific,
  itemRunes,
  partitionApproved,
  propertyRoom,
  readerOf,
  runeApplied,
  runeChoices,
  runedItemOf,
  slottedRunes,
  workingPropertyRunes,
} from '@pioneer/character/domain';
import type {
  Inventory,
  InventoryItem,
  InventoryItemId,
  ItemContent,
  ItemEntry,
  RuneContent,
  RunedContent,
  RuneEntry,
} from '@pioneer/character/domain';
import type { SelectOption } from '@pioneer/frontier';
import { ContentKind, FundamentalRune, RunedItem } from '@pioneer/rules/sdk';
import type { Size } from '@pioneer/rules/sdk';
import { InventoryPlacement, LoadEffect, RuneBadgeKind, RuneNote } from '@pioneer/rules/ui';
import type {
  GradedRune,
  GradedRuneLine,
  InventoryGroup,
  InventoryLine,
  LineLoad,
  LineRunes,
  PropertyRuneLine,
  RuneBadgeData,
} from '@pioneer/rules/ui';

import { CORE_TABLE } from '../../data/character-rule-limit-store';
import type { TableRules } from '../../data/character-rule-limit-store';
import { reasonsByItem } from './sheet-violations';

/** The kinds the inventory section reads: those a character carries, and the runes etched onto them. */
export const INVENTORY_CONTENT_KINDS: ReadonlyArray<ContentKind> = [...INVENTORY_KINDS, ContentKind.Rune];

/** The groups in sheet order. */
const STATES: ReadonlyArray<CarryState> = [CarryState.Worn, CarryState.Held, CarryState.Stowed, CarryState.Dropped];

const GROUP_OF: Readonly<Record<CarryState, InventoryPlacement>> = {
  [CarryState.Worn]: InventoryPlacement.Worn,
  [CarryState.Held]: InventoryPlacement.Held,
  [CarryState.Stowed]: InventoryPlacement.Stowed,
  [CarryState.Dropped]: InventoryPlacement.Dropped,
};

/** What each container holds, by the container's id. */
function contentsByContainer(
  items: ReadonlyArray<InventoryItem>,
): ReadonlyMap<InventoryItemId, ReadonlyArray<InventoryItem>> {
  const contents = new Map<InventoryItemId, Array<InventoryItem>>();

  for (const each of items) {
    if (each.container !== undefined) {
      contents.set(each.container, [...(contents.get(each.container) ?? []), each]);
    }
  }

  return contents;
}

/** The fundamental runes an item's name gives by grade, in the order the rules write them. */
const GRADED_RUNES: ReadonlyArray<GradedRune> = [
  FundamentalRune.Striking,
  FundamentalRune.Resilient,
  FundamentalRune.Reinforcing,
];

/**
 * The runes `item`'s name reads: its potency, its other fundamental runes by grade, and its property runes by name and choice, a
 * rune no loaded pack has left out, each with the choice its crafter made. None for an item with no runes, or a specific item, whose name has them.
 */
export function lineRunes(
  item: InventoryItem,
  entry: ItemEntry | undefined,
  runes: RuneContent,
): LineRunes | undefined {
  const etched = itemRunes(item, entry);

  if (isSpecific(entry) || !hasRunes(etched)) {
    return undefined;
  }

  return {
    potency: etched.potency,
    fundamental: GRADED_RUNES.flatMap((rune): Array<GradedRuneLine> => {
      const grade = etched[rune];

      return grade === undefined ? [] : [{ rune, grade }];
    }),
    property: etched.property.flatMap(({ rune: id, choice }): Array<PropertyRuneLine> => {
      const name = runes.get(id)?.name;

      return name === undefined ? [] : [{ name, choice }];
    }),
  };
}

const HOLE: RuneBadgeData = { kind: RuneBadgeKind.Hole };

/** Why a property rune does nothing: its potency rune is too low, or the engine does not apply it yet; undefined when it works. */
function runeNote(rune: RuneEntry, working: boolean): RuneNote | undefined {
  if (!working) {
    return RuneNote.NoEffect;
  }

  return runeApplied(rune) || runeChoices(rune).length > 0 ? undefined : RuneNote.NotApplied;
}

/** A fundamental rune's badge, or a hole when the item has none and its runes can still be etched. */
function fundamentalBadge(rune: FundamentalRune, grade: number | undefined, etchable: boolean): Array<RuneBadgeData> {
  if (grade !== undefined) {
    return [{ kind: RuneBadgeKind.Fundamental, rune, grade }];
  }

  return etchable ? [HOLE] : [];
}

/** The fundamental runes each kind of item takes, in the order its badges show. Only a weapon and armour take property runes. */
const BADGE_FUNDAMENTALS: Readonly<Record<RunedItem, ReadonlyArray<FundamentalRune>>> = {
  [RunedItem.Weapon]: [FundamentalRune.Potency, FundamentalRune.Striking],
  [RunedItem.Armor]: [FundamentalRune.Potency, FundamentalRune.Resilient],
  [RunedItem.Shield]: [FundamentalRune.Reinforcing],
};

/**
 * A weapon's, armour's or shield's runes as badges: its fundamental runes, then its property runes (one no loaded
 * pack has is left out), and a hole for each rune it has room for and lacks. A specific item's runes cannot change,
 * so it has no holes. A shield has no property runes. Empty for any other item.
 */
function runeBadges(
  item: InventoryItem,
  entry: ItemEntry | undefined,
  runes: RuneContent,
): ReadonlyArray<RuneBadgeData> {
  const kind = runedItemOf(entry);

  if (kind === undefined) {
    return [];
  }

  const etched = itemRunes(item, entry);
  const etchable = !isSpecific(entry);
  const working = new Set(workingPropertyRunes(item, entry, readerOf(runes)));

  const named = etched.property.flatMap(({ rune: id, choice }): Array<RuneBadgeData> => {
    const rune = runes.get(id);

    if (rune === undefined) {
      return [];
    }

    const note = runeNote(rune, working.has(id));
    const badge: RuneBadgeData = { kind: RuneBadgeKind.Property, id, name: rune.name };

    const chosen: RuneBadgeData = choice === undefined ? badge : { ...badge, choice };

    return [note === undefined ? chosen : { ...chosen, note }];
  });

  const room =
    kind === RunedItem.Shield
      ? 0
      : propertyRoom(etched, readerOf(runes)) - slottedRunes(etched, readerOf(runes)).length;

  const free = etchable ? Math.max(0, room) : 0;

  return [
    ...BADGE_FUNDAMENTALS[kind].flatMap((rune) => fundamentalBadge(rune, etched[rune], etchable)),
    ...named,
    ...Array.from({ length: free }, () => HOLE),
  ];
}

/** What each container does to the Bulk it holds, in the words the inventory list uses. */
const LOAD_EFFECTS: Readonly<Record<ContainerEffect, LoadEffect>> = {
  [ContainerEffect.AddsAll]: LoadEffect.AddsAll,
  [ContainerEffect.Ignores]: LoadEffect.Ignores,
  [ContainerEffect.AddsNone]: LoadEffect.AddsNone,
};

/** Tenths in a Bulk: what `containerLoad` counts in. */
const TENTHS = 10;

/** What the container `id` holds against what it can, or undefined when its item holds nothing. */
function loadOf(inventory: Inventory, items: ItemContent, id: InventoryItemId): LineLoad | undefined {
  const load = containerLoad(inventory, items, id);

  return load === undefined
    ? undefined
    : { held: load.held / TENTHS, capacity: load.capacity, effect: LOAD_EFFECTS[load.effect] };
}

/**
 * The table's rules, whether a battle form has the worn and held gear melded into it (#532), and the size an effect
 * resizes that gear to.
 */
export type InventoryRules = TableRules & { readonly melded?: boolean; readonly resizedTo?: Size | undefined };

/** The loose items grouped by how they are carried, each group with the lines `lineOf` makes; empty groups are left out. */
function groupsOf(
  loose: ReadonlyArray<InventoryItem>,
  lineOf: (item: InventoryItem) => InventoryLine,
): ReadonlyArray<InventoryGroup> {
  return STATES.values()
    .map((state) => ({
      placement: GROUP_OF[state],
      lines: loose
        .values()
        .filter((each) => each.carry.state === state)
        .map((each) => lineOf(each))
        .toArray(),
    }))
    .filter((group) => group.lines.length > 0)
    .toArray();
}

/**
 * The inventory as the sheet lists it: loose items grouped worn, held, stowed and dropped as they are carried, each
 * container with what it holds beneath it, and each item named with its runes. Empty groups are left out.
 */
export function sheetInventory(
  inventory: Inventory,
  { items, runes }: RunedContent,
  { limits, approvals, campaign, melded = false, resizedTo }: InventoryRules = CORE_TABLE,
): ReadonlyArray<InventoryGroup> {
  const contents = contentsByContainer(inventory.items);

  const byGm = partitionApproved(
    inventoryViolations(inventory, { items, runes }, limits),
    approvals.filter((each) => each.acknowledgement === undefined),
  );

  const byOwner = partitionApproved(
    byGm.open,
    approvals.filter((each) => each.acknowledgement !== undefined),
  );

  const breaks = reasonsByItem(byOwner.open, runes);
  const approvedBreaks = reasonsByItem(byGm.approved, runes);
  const acknowledgedBreaks = reasonsByItem(byOwner.approved, runes);

  const lineOf = (item: InventoryItem): InventoryLine => {
    const entry = items.get(item.item);

    return {
      id: item.id,
      content: item.item,
      name: item.name ?? entry?.name,
      contentName: item.name === undefined ? undefined : entry?.name,
      quantity: item.quantity,
      bulk: entry?.data.bulk,
      bulkPer: entry?.data.bulkPer,
      hands: item.carry.state === CarryState.Held ? item.carry.hands : undefined,
      invested: item.invested === true,
      melded: melded && activeState(item, entry) !== undefined,
      resizedTo: !melded && activeState(item, entry) !== undefined ? resizedTo : undefined,
      runes: lineRunes(item, entry, runes),
      runeBadges: runeBadges(item, entry, runes),
      breaks: breaks.get(item.id) ?? [],
      approved: approvedBreaks.get(item.id) ?? [],
      acknowledged: acknowledgedBreaks.get(item.id) ?? [],
      keyItem: item.keyItem !== undefined,
      keyItemLink:
        item.keyItem === undefined || campaign === undefined ? undefined : ['/campaigns', campaign, 'inventory'],
      load: loadOf(inventory, items, item.id),
      contents: (contents.get(item.id) ?? []).map((inside) => lineOf(inside)),
    };
  };

  const loose = inventory.items.filter((each) => each.container === undefined);

  return groupsOf(loose, lineOf);
}

/** The value of the "carried loose" option where an item can be put. */
export const LOOSE = '';

/**
 * Where an item can go: every container the character has, by its name, less `moving` and whatever it holds, so a
 * container is never offered a place inside itself. Undefined `moving` is a new item.
 */
export function containerOptions(
  inventory: Inventory,
  content: ItemContent,
  moving: InventoryItemId | undefined,
): ReadonlyArray<SelectOption<string>> {
  const excluded = moving === undefined ? new Set<InventoryItemId>() : heldBy(inventory.items, moving);

  return inventory.items
    .filter((each) => isContainer(content.get(each.item)) && !excluded.has(each.id))
    .map((each) => ({ value: each.id, label: each.name ?? content.get(each.item)?.name ?? each.id }));
}

/** `id` and everything inside it, however deep. */
function heldBy(items: ReadonlyArray<InventoryItem>, id: InventoryItemId): ReadonlySet<InventoryItemId> {
  const held = new Set([id]);
  let grew = true;

  while (grew) {
    grew = false;

    for (const each of items) {
      if (each.container !== undefined && held.has(each.container) && !held.has(each.id)) {
        held.add(each.id);
        grew = true;
      }
    }
  }

  return held;
}
