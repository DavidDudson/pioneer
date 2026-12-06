import {
  BulkCount,
  BulkWeight,
  ContentId,
  contentId,
  EntrySlug,
  FundamentalRune,
  PackId,
  Size,
} from '@pioneer/rules/sdk';

import { InventoryPlacement } from '../inventory/inventory-line';
import type { InventoryGroup, InventoryLine } from '../inventory/inventory-line';
import { RuneBadgeKind } from '../inventory/rune-badge/rune-badge-data';

const CHALK_PIECES = 10;
const ARROWS = 50;
const ARROWS_PER_BULK = 10;
const ONE_BULK = BulkCount.parse(1);

/** A line of one light item, unless `overrides` say otherwise. */
function line(id: string, name: string | undefined, overrides: Partial<InventoryLine> = {}): InventoryLine {
  return {
    id,
    content: ContentId.parse(contentId(PackId.parse('player-core'), EntrySlug.parse(`equipment:${id}`))),
    name,
    contentName: undefined,
    quantity: 1,
    bulk: BulkWeight.Light,
    bulkPer: undefined,
    hands: undefined,
    invested: false,
    runes: undefined,
    breaks: [],
    approved: [],
    keyItem: false,
    contents: [],
    ...overrides,
  };
}

/**
 * A fighter's gear: +1 resilient armour, an invested cloak and a backpack holding a pouch of chalk, a +1 greater striking flaming sword in one hand, loose
 * treasure and arrows, and a shield dropped.
 */
export const FIGHTER_INVENTORY: ReadonlyArray<InventoryGroup> = [
  {
    placement: InventoryPlacement.Worn,
    lines: [
      line('armor', 'Leather Armor', {
        bulk: ONE_BULK,
        invested: true,
        runes: { potency: 1, fundamental: [{ rune: FundamentalRune.Resilient, grade: 1 }], property: [] },
      }),
      line('cloak', 'Cloak of Elvenkind', { invested: true }),
      line('backpack', 'Backpack', {
        bulk: BulkWeight.Negligible,
        contents: [
          line('rope', 'Climbing rope', { contentName: 'Rope' }),
          line('pouch', 'Belt Pouch', {
            bulk: BulkWeight.Negligible,
            contents: [line('chalk', 'Chalk', { quantity: CHALK_PIECES, bulk: BulkWeight.Negligible })],
          }),
        ],
      }),
    ],
  },
  {
    placement: InventoryPlacement.Held,
    lines: [
      line('longsword', 'Longsword', {
        bulk: ONE_BULK,
        hands: 1,
        runes: {
          potency: 1,
          fundamental: [{ rune: FundamentalRune.Striking, grade: 2 }],
          property: [{ name: 'Flaming', choice: undefined }],
        },
      }),
    ],
  },
  {
    placement: InventoryPlacement.Stowed,
    lines: [
      line('diamond', 'Diamond', { quantity: 2, bulk: BulkWeight.Negligible }),
      line('arrows', 'Arrows', { quantity: ARROWS, bulkPer: ARROWS_PER_BULK }),
      line('lost', undefined, { bulk: undefined }),
    ],
  },
  { placement: InventoryPlacement.Dropped, lines: [line('shield', 'Steel Shield', { bulk: ONE_BULK })] },
];

const FLAMING_RUNE = ContentId.parse('00000000-0000-4000-8000-000000000001');

/** Runed gear: +2 resilient armour with a free slot, a +1 greater striking flaming sword with a free slot, and a reinforced shield with a free slot. */
/** The fighter's gear while an effect resizes it with a Large character: what is worn or held says so, the rest does not. */
export const RESIZED_INVENTORY: ReadonlyArray<InventoryGroup> = FIGHTER_INVENTORY.map((group) => resizedGroup(group));

function resizedLine(each: InventoryLine): InventoryLine {
  return { ...each, resizedTo: Size.Large };
}

function resizedGroup(group: InventoryGroup): InventoryGroup {
  const carried = group.placement === InventoryPlacement.Worn || group.placement === InventoryPlacement.Held;

  return carried ? { ...group, lines: group.lines.map(resizedLine) } : group;
}

export const RUNED_INVENTORY: ReadonlyArray<InventoryGroup> = [
  {
    placement: InventoryPlacement.Worn,
    lines: [
      line('armor', 'Breastplate', {
        bulk: ONE_BULK,
        invested: true,
        runes: { potency: 2, fundamental: [{ rune: FundamentalRune.Resilient, grade: 1 }], property: [] },
        runeBadges: [
          { kind: RuneBadgeKind.Fundamental, rune: FundamentalRune.Potency, grade: 2 },
          { kind: RuneBadgeKind.Fundamental, rune: FundamentalRune.Resilient, grade: 1 },
          { kind: RuneBadgeKind.Hole },
        ],
      }),
    ],
  },
  {
    placement: InventoryPlacement.Held,
    lines: [
      line('longsword', 'Longsword', {
        bulk: ONE_BULK,
        hands: 1,
        runes: {
          potency: 1,
          fundamental: [{ rune: FundamentalRune.Striking, grade: 2 }],
          property: [{ name: 'Flaming', choice: undefined }],
        },
        runeBadges: [
          { kind: RuneBadgeKind.Fundamental, rune: FundamentalRune.Potency, grade: 1 },
          { kind: RuneBadgeKind.Fundamental, rune: FundamentalRune.Striking, grade: 2 },
          { kind: RuneBadgeKind.Property, id: FLAMING_RUNE, name: 'Flaming' },
          { kind: RuneBadgeKind.Hole },
        ],
      }),
      line('shield', 'Steel Shield', {
        bulk: ONE_BULK,
        hands: 1,
        runes: { potency: undefined, fundamental: [{ rune: FundamentalRune.Reinforcing, grade: 2 }], property: [] },
        runeBadges: [
          { kind: RuneBadgeKind.Fundamental, rune: FundamentalRune.Reinforcing, grade: 2 },
          { kind: RuneBadgeKind.Hole },
        ],
      }),
    ],
  },
];

/** Armour etched twice with Energy Resistant, for fire and for cold: the name tells the two apart. */
export const CHOSEN_RUNES_INVENTORY: ReadonlyArray<InventoryGroup> = [
  {
    placement: InventoryPlacement.Worn,
    lines: [
      line('armor', 'Leather Armor', {
        bulk: ONE_BULK,
        runes: {
          potency: undefined,
          fundamental: [],
          property: [
            { name: 'Energy Resistant', choice: 'fire' },
            { name: 'Energy Resistant', choice: 'cold' },
          ],
        },
        runeBadges: [],
      }),
    ],
  },
];
