import {
  activationUseKey,
  CarryState,
  heldCount,
  isBondedTo,
  isInvestable,
  isStaff,
  itemActivationsOf,
  itemContent,
  spellContent,
  spellCost,
  SpendCount,
} from '@pioneer/character/domain';
import type {
  ActionCostRange,
  Character,
  InventoryItem,
  ItemEntry,
  ResourcesSpent,
  TurnState,
} from '@pioneer/character/domain';
import { ActionOriginKind, ActionStatus } from '@pioneer/rules/engine';
import type { StatisticInputs } from '@pioneer/rules/engine';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { ActionMode, FrequencyPeriod, STAFF_CANTRIP } from '@pioneer/rules/sdk';
import type { ActionCost, ContentId } from '@pioneer/rules/sdk';
import { ActionResourceKind, STAFF_SPELL_BLOCK_MESSAGES, StaffSpellsMessage } from '@pioneer/rules/ui';
import type {
  ActionLine,
  ActionResource,
  Chip,
  StaffCastOptionLine,
  StaffSpellLine,
  UsePayment,
  UsePayOption,
} from '@pioneer/rules/ui';
import { message } from '@pioneer/shared/kernel';
import type { MessageDescriptor } from '@pioneer/shared/kernel';

import { turnFit } from './sheet-actions';
import { traitChips } from './sheet-build';
import { consumableLines } from './sheet-consumables';
import { sheetCounted } from './sheet-counted';
import { sheetStaves } from './sheet-staves';

/** Why an item the character carries cannot be used yet. */
const ItemReasonMessage = {
  Stowed: 'character.sheet.itemActions.stowed',
  NotInvested: 'character.sheet.itemActions.notInvested',
  NoUses: 'character.sheet.itemActions.noUses',
  UsedThisMinute: 'character.sheet.itemActions.usedThisMinute',
  UsedThisTenMinutes: 'character.sheet.itemActions.usedThisTenMinutes',
  UsedThisHour: 'character.sheet.itemActions.usedThisHour',
  NoCharges: 'character.sheet.itemActions.noCharges',
  NotPrepared: 'character.sheet.itemActions.notPrepared',
  Unresolved: 'character.sheet.consumables.unresolved',
} as const;

/** The reason for each period whose uses come back by a countdown, which says how many rounds are left. */
const COUNTDOWN_REASONS: Readonly<Partial<Record<FrequencyPeriod, string>>> = {
  [FrequencyPeriod.Minute]: ItemReasonMessage.UsedThisMinute,
  [FrequencyPeriod.TenMinutes]: ItemReasonMessage.UsedThisTenMinutes,
  [FrequencyPeriod.Hour]: ItemReasonMessage.UsedThisHour,
};

/** Why an activation with no uses left is unavailable: "used this hour, 42 rounds left" while its countdown runs, else that it has none. */
function noUsesReason(per: FrequencyPeriod, rounds: number | undefined): MessageDescriptor {
  const key = COUNTDOWN_REASONS[per];

  return rounds === undefined || key === undefined ? message(ItemReasonMessage.NoUses) : message(key, { rounds });
}

/** What the item actions are worked out against: the turn that pays their cost, the spent resources and the character's values. */
export interface SheetItemPlay {
  readonly resources: ResourcesSpent;
  readonly turn?: TurnState | undefined;
  readonly inputs: StatisticInputs;
}

/** One usable thing an item gives, before the turn decides whether it can be paid for. */
interface ItemAction {
  readonly id: ContentId;
  readonly name: string;
  readonly traits: ReadonlyArray<Chip>;
  readonly cost: ActionCost | undefined;
  readonly range: ActionCostRange | undefined;
  /** What it spends; absent for an activation with no frequency, which takes only its actions. */
  readonly resource?: ActionResource | undefined;
  readonly payment?: UsePayment | undefined;
  /** The ways to pay when there is more than one, each with its button label. */
  readonly payOptions?: ReadonlyArray<UsePayOption>;
  /** Why it cannot be used whatever the turn leaves. */
  /** The period it comes back over when its uses or charges are spent; absent otherwise. */
  readonly recharge?: FrequencyPeriod | undefined;
  /** The effect using it puts on the character. */
  readonly applies?: ContentId | undefined;
  readonly unapplied?: true | undefined;
  readonly reasons: ReadonlyArray<MessageDescriptor>;
}

/** Items work in every mode: a potion is drunk in a fight and between adventures alike. */
const ALL_MODES: ReadonlyArray<ActionMode> = [ActionMode.Encounter, ActionMode.Exploration, ActionMode.Downtime];

/** The action list's line for `item`, unusable when it has a reason of its own or the turn cannot pay for it. */
function lineOf(item: ItemAction, turn: TurnState | undefined): ActionLine {
  const fit = turnFit(turn, item.cost, item.range);
  const reasons = [...item.reasons, ...fit.reasons];

  return {
    id: item.id,
    name: item.name,
    traits: item.traits,
    cost: item.cost,
    modes: ALL_MODES,
    origin: { kind: ActionOriginKind.Item },
    source: undefined,
    status: reasons.length > 0 || fit.affordable === false ? ActionStatus.Unavailable : ActionStatus.Available,
    reasons,
    recharge: item.recharge,
    applies: item.applies,
    unapplied: item.unapplied,
    resource: item.resource,
    payment: item.payment,
    payOptions: item.payOptions,
    roll: undefined,
    priority: undefined,
    dormant: false,
    upTo: item.range?.upTo,
    affordable: fit.affordable,
    affordableUpTo: fit.affordableUpTo,
  };
}

/** The cost an activation or consumable has, with the most actions it can run to. */
function rangeOf(cost: ActionCost, upTo: number | undefined): ActionCostRange {
  return { cost, upTo: upTo === undefined ? undefined : SpendCount.parse(upTo) };
}

/** The consumables held, each with its stack as the resource it spends. */
function consumableActions(registry: ContentRegistry, character: Character, play: SheetItemPlay): Array<ItemAction> {
  const entries = itemContent(registry);

  return consumableLines(registry, character, { turn: play.turn, inputs: play.inputs }).map((line): ItemAction => ({
    id: line.id,
    name: line.name,
    traits: traitChips(registry, entries.get(line.id)?.traits ?? []),
    cost: line.cost,
    range: rangeOf(line.cost, line.upTo),
    resource: { kind: ActionResourceKind.Quantity, current: line.quantity },
    payment: { consumable: line.key },
    reasons:
      line.unresolved === undefined ? [] : [message(ItemReasonMessage.Unresolved, { reference: line.unresolved })],
  }));
}

/** Why an item held in this way cannot be used whatever its content says: stowed, or not invested when it must be. */
function heldReasons(held: InventoryItem, entry: ItemEntry): Array<MessageDescriptor> {
  const own: Array<MessageDescriptor> = [];

  if (held.carry.state === CarryState.Stowed) {
    own.push(message(ItemReasonMessage.Stowed));
  }

  if (isInvestable(held, entry) && held.invested !== true) {
    own.push(message(ItemReasonMessage.NotInvested));
  }

  return own;
}

/** The activations of the items the character carries, each with the uses it has left when it has a frequency. */
function activationActions(registry: ContentRegistry, character: Character, play: SheetItemPlay): Array<ItemAction> {
  const entries = itemContent(registry);
  const activations = itemActivationsOf(registry);
  const counted = sheetCounted(registry, character);

  return character.document.inventory.items.flatMap((held): Array<ItemAction> => {
    const entry = entries.get(held.item);

    const bonded = entry !== undefined && isBondedTo(held, entry, character.id);

    if (entry === undefined || (held.carry.state === CarryState.Dropped && !bonded)) {
      return [];
    }

    const own = bonded ? [] : heldReasons(held, entry);

    return activations(held).flatMap(({ slug, name, cost, upTo, frequency, effect, unapplied }): Array<ItemAction> => {
      const key = activationUseKey(held.id, slug);
      const maximum = counted.uses.get(key);
      const itemName: string = held.name ?? entry.name;
      const activationName: string = name;
      const title = itemName === activationName ? itemName : `${itemName}: ${activationName}`;

      const base = {
        id: entry.id,
        name: title,
        traits: [],
        cost,
        range: cost === undefined ? undefined : rangeOf(cost, upTo),
        applies: effect,
        unapplied,
      };

      if (frequency === undefined) {
        return [{ ...base, reasons: own }];
      }

      if (maximum === undefined) {
        return [];
      }

      const current = heldCount({ spent: play.resources.uses, maxima: counted.uses, key });

      return [
        {
          ...base,
          resource: { kind: ActionResourceKind.Uses, current, max: maximum.max },
          payment: { use: key },
          reasons: current === 0 ? [...own, noUsesReason(frequency.per, play.resources.countdowns[key])] : own,
          recharge: current === 0 ? frequency.per : undefined,
        },
      ];
    });
  });
}

/** The words for a way to cast `spell` from a staff, as the Staves section words it: the charges and the slot it spends. */
function staffOptionLabel(option: StaffCastOptionLine, spell: StaffSpellLine): MessageDescriptor {
  if (spell.heightenedTo !== undefined) {
    return message(StaffSpellsMessage.CastCantrip, { rank: spell.heightenedTo });
  }

  return option.slotRank === undefined
    ? message(StaffSpellsMessage.CastCharges, { charges: option.charges })
    : message(StaffSpellsMessage.CastSlot, { charges: option.charges, rank: option.slotRank });
}

/** The spells of the staves the character holds, each cast with the staff's charges. */
function staffActions(registry: ContentRegistry, character: Character, play: SheetItemPlay): Array<ItemAction> {
  const spells = spellContent(registry);

  return sheetStaves(registry, character, { resources: play.resources }).flatMap((staff) =>
    staff.spells.map((spell): ItemAction => {
      const found = spells.anySpell(spell.id);
      const range = found === undefined ? undefined : spellCost(found);
      const reasons: Array<MessageDescriptor> = [];

      if (staff.charges === undefined) {
        reasons.push(message(ItemReasonMessage.NotPrepared));
      } else if (spell.blocked !== undefined) {
        reasons.push(
          message(STAFF_SPELL_BLOCK_MESSAGES[spell.blocked], { rank: spell.rank === STAFF_CANTRIP ? 0 : spell.rank }),
        );
      } else if (spell.options.length === 0) {
        reasons.push(message(ItemReasonMessage.NoCharges));
      }

      return {
        id: spell.id,
        name: `${spell.name} (${staff.name})`,
        traits: [],
        cost: range?.cost,
        range,
        resource: { kind: ActionResourceKind.Charges, current: staff.charges?.left ?? 0, max: staff.charges?.max },
        payment: { staff: { item: staff.key, spell: spell.id } },
        payOptions: spell.options.map((option): UsePayOption => ({
          payment: { staff: { item: staff.key, spell: spell.id, slot: option.slot } },
          label: staffOptionLabel(option, spell),
        })),
        reasons,
        recharge: staff.charges?.left === 0 ? FrequencyPeriod.Day : undefined,
      };
    }),
  );
}

/**
 * The actions the character's items give (#1776): a consumable, an activation with a frequency and a staff's spell, each
 * with the resource using it spends. An item that is dropped is not listed; one that is stowed, or not invested when it
 * must be, is listed unusable with the reason.
 */
export function sheetItemActions(
  registry: ContentRegistry,
  character: Character,
  play: SheetItemPlay,
): ReadonlyArray<ActionLine> {
  return [
    ...consumableActions(registry, character, play),
    ...activationActions(registry, character, play),
    ...staffActions(registry, character, play),
  ].map((item) => lineOf(item, play.turn));
}

/** Whether the character holds a staff, which is when its spells are worth loading. Reads item content, so false while that loads. */
export function holdsStaff(registry: ContentRegistry, character: Character): boolean {
  const content = itemContent(registry);

  return character.document.inventory.items.some((item) => isStaff(item, content));
}
