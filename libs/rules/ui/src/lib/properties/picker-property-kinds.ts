import { FilterOperator } from '@pioneer/frontier';
import { PropertyAlign } from '@pioneer/frontier/data';
import type { PropertyContext, PropertyKind } from '@pioneer/frontier/data';
import type { AttributeBoost } from '@pioneer/rules/sdk';

import { AmountCell } from './cells/amount-cell.component';
import { BoostsCell } from './cells/boosts-cell.component';
import { CountCell } from './cells/count-cell.component';
import { MessageChipsCell } from './cells/message-chips-cell.component';
import { ModifierCell, SIGN_EXCEPT_ZERO } from './cells/modifier-cell.component';
import { OrderedLinesCell } from './cells/ordered-lines-cell.component';
import type { Amount, Count, MessageLine, OrderedLines } from './message-line';
import { compareNumbers, NOTHING_TO_SORT } from './sort-order';

/** The ids of the kinds the pickers' own facts use: a signed modifier, a number with its unit, message chips, boosts. */
export const PickerPropertyKindId = {
  Modifier: 'rules-modifier',
  Amount: 'rules-amount',
  Messages: 'rules-messages',
  Boosts: 'rules-boosts',
  Count: 'rules-count',
  OrderedLines: 'rules-ordered-lines',
} as const;

/** A modifier or penalty with its sign; one that is not there sorts first. */
const MODIFIER_KIND: PropertyKind<number | undefined> = {
  id: PickerPropertyKindId.Modifier,
  align: PropertyAlign.End,
  operators: [FilterOperator.Is, FilterOperator.Between],
  cell: ModifierCell,
  compare: (left, right) => compareNumbers(left ?? NOTHING_TO_SORT, right ?? NOTHING_TO_SORT),
  text: (value, context: PropertyContext) => (value === undefined ? '' : context.formatNumber(value, SIGN_EXCEPT_ZERO)),
};

/** A number with its unit in words (`20 HP`), ordered by the number. */
const AMOUNT_KIND: PropertyKind<Amount> = {
  id: PickerPropertyKindId.Amount,
  align: PropertyAlign.End,
  operators: [FilterOperator.Is, FilterOperator.Between],
  cell: AmountCell,
  compare: (left, right) => compareNumbers(left.value, right.value),
  text: (value, context) => context.translate(value.key, { value: context.formatNumber(value.value) }),
};

function messageWords(chips: ReadonlyArray<MessageLine>, context: PropertyContext): string {
  return context.formatList(chips.map(({ key, params }) => context.translate(key, params)));
}

/** Chips named by a message key and its parameters; sorts and reads by the words they translate to. */
const MESSAGES_KIND: PropertyKind<ReadonlyArray<MessageLine>> = {
  id: PickerPropertyKindId.Messages,
  align: PropertyAlign.Start,
  operators: [FilterOperator.IsAnyOf, FilterOperator.Is, FilterOperator.IsNot],
  cell: MessageChipsCell,
  compare: (left, right, context) => context.compareText(messageWords(left, context), messageWords(right, context)),
  text: messageWords,
};

/** The attribute boosts an entry gives, ordered by how many. */
const BOOSTS_KIND: PropertyKind<ReadonlyArray<AttributeBoost>> = {
  id: PickerPropertyKindId.Boosts,
  align: PropertyAlign.Start,
  operators: [FilterOperator.Is, FilterOperator.IsNot],
  cell: BoostsCell,
  compare: (left, right) => compareNumbers(left.length, right.length),
  text: (value, context) => context.formatList(value.map((boost) => boost.join('/'))),
};

/** A count out of a total as a meter, ordered by how full it is. */
const COUNT_KIND: PropertyKind<Count> = {
  id: PickerPropertyKindId.Count,
  align: PropertyAlign.Start,
  operators: [FilterOperator.Is],
  cell: CountCell,
  compare: (left, right) => compareNumbers(left.used / Math.max(left.max, 1), right.used / Math.max(right.max, 1)),
  text: (value, context) => `${context.formatNumber(value.used)} / ${context.formatNumber(value.max)}`,
};

/** Chips named by message lines, ordered by a number of their own (the Bulk held, the lines inside). */
const ORDERED_LINES_KIND: PropertyKind<OrderedLines> = {
  id: PickerPropertyKindId.OrderedLines,
  align: PropertyAlign.Start,
  operators: [FilterOperator.Is, FilterOperator.IsNot],
  cell: OrderedLinesCell,
  compare: (left, right) => compareNumbers(left.order, right.order),
  text: (value, context) => messageWords(value.lines, context),
};

/** The kinds the ancestry, class, slot, skill, attribute and language pickers add. */
export const PICKER_PROPERTY_KINDS: ReadonlyArray<PropertyKind> = [
  MODIFIER_KIND,
  AMOUNT_KIND,
  MESSAGES_KIND,
  BOOSTS_KIND,
  COUNT_KIND,
  ORDERED_LINES_KIND,
];
