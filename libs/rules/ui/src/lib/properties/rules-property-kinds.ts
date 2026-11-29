import type { Provider } from '@angular/core';
import { FilterOperator } from '@pioneer/frontier';
import { PropertyAlign, providePropertyKinds } from '@pioneer/frontier/data';
import type { PropertyContext, PropertyKind } from '@pioneer/frontier/data';
import { bulkInTenths, priceInCopper } from '@pioneer/rules/sdk';
import type { Bulk, Price, RichText, SourceRef } from '@pioneer/rules/sdk';

import { ActionCostCell } from '../picker-cells/action-cost-cell/action-cost-cell.component';
import { BulkCell } from '../picker-cells/bulk-cell/bulk-cell.component';
import type { Chip } from '../picker-cells/chip-list/chip-list.component';
import { ChipList } from '../picker-cells/chip-list/chip-list.component';
import { LevelCell } from '../picker-cells/level-cell/level-cell.component';
import { ACTION_KIND_MESSAGES } from '../picker-cells/picker-cell-messages';
import type { ActionKind } from '../picker-cells/picker-cell-messages';
import { PrerequisiteList, PrerequisiteState } from '../picker-cells/prerequisite-list/prerequisite-list.component';
import type { PrerequisiteLine } from '../picker-cells/prerequisite-list/prerequisite-list.component';
import { PriceCell } from '../picker-cells/price-cell/price-cell.component';
import { ACTION_ORDER } from '../picker-cells/rules-table-schema';
import { SummaryCell } from '../picker-cells/summary-cell/summary-cell.component';
import { FacetLabelsCell } from './cells/facet-labels-cell.component';
import { RankedLabelCell } from './cells/ranked-label-cell.component';
import { SourcesCell } from './cells/sources-cell.component';
import { richTextWords } from './feat-reads';
import type { Ranked } from './message-line';
import { PICKER_PROPERTY_KINDS, PickerPropertyKindId } from './picker-property-kinds';
import { compareNumbers, NOTHING_TO_SORT } from './sort-order';

/** The ids of the kinds rules properties use, besides the four frontier ships. */
export const RulesPropertyKindId = {
  Level: 'rules-level',
  Chips: 'rules-chips',
  ActionCost: 'rules-action-cost',
  Prerequisites: 'rules-prerequisites',
  Sources: 'rules-sources',
  FacetLabels: 'rules-facet-labels',
  RankedLabel: 'rules-ranked-label',
  FacetNumber: 'rules-facet-number',
  Price: 'rules-price',
  Bulk: 'rules-bulk',
  Summary: 'rules-summary',
  ...PickerPropertyKindId,
} as const;

const LEVEL_KIND: PropertyKind<number | undefined> = {
  id: RulesPropertyKindId.Level,
  align: PropertyAlign.End,
  operators: [FilterOperator.Is, FilterOperator.Between],
  cell: LevelCell,
  compare: (left, right) => compareNumbers(left ?? NOTHING_TO_SORT, right ?? NOTHING_TO_SORT),
  text: (value, context: PropertyContext) => (value === undefined ? '' : context.formatNumber(value)),
};

function labelsOf(chips: ReadonlyArray<Chip>): string {
  return chips.map(({ label }) => label).join(' ');
}

const CHIPS_KIND: PropertyKind<ReadonlyArray<Chip>> = {
  id: RulesPropertyKindId.Chips,
  align: PropertyAlign.Start,
  operators: [FilterOperator.IsAnyOf, FilterOperator.Is, FilterOperator.IsNot],
  cell: ChipList,
  compare: (left, right, context) => context.compareText(labelsOf(left), labelsOf(right)),
  text: labelsOf,
};

const ACTION_COST_KIND: PropertyKind<ActionKind> = {
  id: RulesPropertyKindId.ActionCost,
  align: PropertyAlign.Start,
  operators: [FilterOperator.Is, FilterOperator.IsNot, FilterOperator.IsAnyOf],
  cell: ActionCostCell,
  compare: (left, right) => compareNumbers(ACTION_ORDER.indexOf(left), ACTION_ORDER.indexOf(right)),
  text: (value, context) => context.translate(ACTION_KIND_MESSAGES[value].label),
};

function unmetCount(lines: ReadonlyArray<PrerequisiteLine>): number {
  return lines.filter(({ state }) => state === PrerequisiteState.Unmet).length;
}

const PREREQUISITES_KIND: PropertyKind<ReadonlyArray<PrerequisiteLine>> = {
  id: RulesPropertyKindId.Prerequisites,
  align: PropertyAlign.Start,
  operators: [FilterOperator.Is, FilterOperator.IsNot],
  cell: PrerequisiteList,
  compare: (left, right) => compareNumbers(unmetCount(left), unmetCount(right)),
  text: (value) => value.map(({ label }) => label).join(', '),
};

const SOURCES_KIND: PropertyKind<ReadonlyArray<SourceRef>> = {
  id: RulesPropertyKindId.Sources,
  align: PropertyAlign.Start,
  operators: [FilterOperator.IsAnyOf, FilterOperator.Is, FilterOperator.IsNot],
  cell: SourcesCell,
  compare: (left, right) => compareNumbers(left.length, right.length),
  text: (value, context) => context.formatNumber(value.length),
};

function facetWords(keys: ReadonlyArray<string>, context: PropertyContext): string {
  return keys.map((key) => context.translate(key)).join(', ');
}

/** The message keys of a facet's values; sorts and reads by the words they translate to. */
const FACET_LABELS_KIND: PropertyKind<ReadonlyArray<string>> = {
  id: RulesPropertyKindId.FacetLabels,
  align: PropertyAlign.Start,
  operators: [FilterOperator.IsAnyOf, FilterOperator.Is, FilterOperator.IsNot],
  cell: FacetLabelsCell,
  compare: (left, right, context) => context.compareText(facetWords(left, context), facetWords(right, context)),
  text: facetWords,
};

/** A label of a closed, ordered set: it reads by its words and sorts by where it sits in the set. */
const RANKED_LABEL_KIND: PropertyKind<Ranked> = {
  id: RulesPropertyKindId.RankedLabel,
  align: PropertyAlign.Start,
  operators: [FilterOperator.IsAnyOf, FilterOperator.Is, FilterOperator.IsNot],
  cell: RankedLabelCell,
  compare: (left, right) => compareNumbers(left.order, right.order),
  text: (value, context) => context.translate(value.key),
};

/** A range facet's value in the unit shown; an entry without one sorts first. */
const FACET_NUMBER_KIND: PropertyKind<number | undefined> = {
  id: RulesPropertyKindId.FacetNumber,
  align: PropertyAlign.End,
  operators: [FilterOperator.Is, FilterOperator.Between],
  compare: (left, right) => compareNumbers(left ?? NOTHING_TO_SORT, right ?? NOTHING_TO_SORT),
  text: (value, context: PropertyContext) => (value === undefined ? '' : context.formatNumber(value)),
};

/** A price in coins, ordered by its worth in copper; an item with none sorts first. */
const PRICE_KIND: PropertyKind<Price | undefined> = {
  id: RulesPropertyKindId.Price,
  align: PropertyAlign.End,
  operators: [FilterOperator.Is, FilterOperator.Between],
  cell: PriceCell,
  compare: (left, right) =>
    compareNumbers(
      left === undefined ? NOTHING_TO_SORT : priceInCopper(left),
      right === undefined ? NOTHING_TO_SORT : priceInCopper(right),
    ),
  text: (value, context) => (value === undefined ? '' : context.formatNumber(priceInCopper(value))),
};

/** Bulk as the rules print it, ordered by tenths of Bulk; an item with none sorts first. */
const BULK_KIND: PropertyKind<Bulk | undefined> = {
  id: RulesPropertyKindId.Bulk,
  align: PropertyAlign.End,
  operators: [FilterOperator.Is, FilterOperator.Between],
  cell: BulkCell,
  compare: (left, right) =>
    compareNumbers(
      left === undefined ? NOTHING_TO_SORT : bulkInTenths(left),
      right === undefined ? NOTHING_TO_SORT : bulkInTenths(right),
    ),
  text: (value, context) => (value === undefined ? '' : context.formatNumber(bulkInTenths(value))),
};

/** A short rich-text summary, cut off after two lines. It has no order of its own. */
const SUMMARY_KIND: PropertyKind<RichText> = {
  id: RulesPropertyKindId.Summary,
  align: PropertyAlign.Start,
  operators: [FilterOperator.Is, FilterOperator.IsNot],
  cell: SummaryCell,
  compare: () => 0,
  text: (value) => richTextWords(value, () => undefined),
};

/** The kinds the rules libraries add to frontier's. */
export const RULES_PROPERTY_KINDS: ReadonlyArray<PropertyKind> = [
  LEVEL_KIND,
  CHIPS_KIND,
  ACTION_COST_KIND,
  PREREQUISITES_KIND,
  SOURCES_KIND,
  FACET_LABELS_KIND,
  RANKED_LABEL_KIND,
  FACET_NUMBER_KIND,
  PRICE_KIND,
  BULK_KIND,
  SUMMARY_KIND,
  ...PICKER_PROPERTY_KINDS,
];

/** Registers the rules kinds. Provide it where a table built from rules properties is shown. */
export function provideRulesPropertyKinds(): Provider {
  return providePropertyKinds(...RULES_PROPERTY_KINDS);
}
