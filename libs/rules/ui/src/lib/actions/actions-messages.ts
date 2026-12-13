import { ActionOriginKind, ActionStatus } from '@pioneer/rules/engine';
import { ActionCost, ActionMode, AnathemaTag, FrequencyPeriod } from '@pioneer/rules/sdk';

import { ActionCategory, ActionResourceKind } from './action-line';

/** Message keys the actions list renders with, spelled out so the key check sees them. */
export const ActionsMessage = {
  /** The label of the Now and All switch. */
  ViewLabel: 'rules.actions.viewLabel',
  /** The label of the row of subtabs that split the actions by kind. */
  CategoriesLabel: 'rules.actions.categoriesLabel',
  /** "Now": what the character can do at this moment. */
  NowView: 'rules.actions.nowView',
  /** "All": everything the character can ever do. */
  AllView: 'rules.actions.allView',
  /** Nothing to do right now. */
  EmptyNow: 'rules.actions.emptyNow',
  /** No action matches the filters. */
  EmptyAll: 'rules.actions.emptyAll',
  /** The summary of the filters in the All view. */
  Filters: 'rules.actions.filters',
  FilterMode: 'rules.actions.filterMode',
  FilterCost: 'rules.actions.filterCost',
  FilterTrait: 'rules.actions.filterTrait',
  FilterSource: 'rules.actions.filterSource',
  /** "Granted by Shield Block": where an action the character was granted comes from. */
  GrantedBy: 'rules.actions.grantedBy',
  /** Heading over the actions with no cost. */
  Passive: 'rules.actions.passive',
  /** The button that uses an action. */
  Use: 'rules.actions.use',
  /** The button that uses a variable-cost action for one action. */
  UseForOne: 'rules.actions.useForOne',
  /** The button that uses a variable-cost action for {count} actions. */
  UseForMany: 'rules.actions.useForMany',
  /** Label of an action's trigger in its hover summary. */
  SummaryTrigger: 'rules.actions.summary.trigger',
  /** Label of what an action needs in its hover summary. */
  SummaryRequirements: 'rules.actions.summary.requirements',
  /** Label of when a spent action can be used again in its hover summary. */
  SummaryRecharge: 'rules.actions.summary.recharge',
  /** Says the effect of an item activation is not applied, so the player applies it by hand. */
  SummaryUnapplied: 'rules.actions.summary.unapplied',
} as const;

/** The warning an action's row shows when it breaks an anathema of the character's deity, by the anathema. */
export const ANATHEMA_MESSAGES: Readonly<Record<AnathemaTag, string>> = {
  [AnathemaTag.Lie]: 'rules.actions.anathema.lie',
  [AnathemaTag.CreateUndead]: 'rules.actions.anathema.createUndead',
};

/** When a spent action can be used again, by the period its frequency refreshes over. */
export const RechargeMessage: Readonly<Record<FrequencyPeriod, string>> = {
  [FrequencyPeriod.Turn]: 'rules.actions.recharge.turn',
  [FrequencyPeriod.Round]: 'rules.actions.recharge.round',
  [FrequencyPeriod.Minute]: 'rules.actions.recharge.minute',
  [FrequencyPeriod.TenMinutes]: 'rules.actions.recharge.tenMinutes',
  [FrequencyPeriod.Hour]: 'rules.actions.recharge.hour',
  [FrequencyPeriod.TwentyFourHours]: 'rules.actions.recharge.twentyFourHours',
  [FrequencyPeriod.Day]: 'rules.actions.recharge.day',
  [FrequencyPeriod.Week]: 'rules.actions.recharge.week',
  [FrequencyPeriod.Month]: 'rules.actions.recharge.month',
  [FrequencyPeriod.Year]: 'rules.actions.recharge.year',
  [FrequencyPeriod.PolymorphEffect]: 'rules.actions.recharge.polymorphEffect',
} as const;

/** How each action cost is worded, spelled out so the key check sees them. */
export const ACTION_COST_MESSAGES: Readonly<Record<ActionCost, string>> = {
  [ActionCost.One]: 'rules.facet.actionCost.one',
  [ActionCost.Two]: 'rules.facet.actionCost.two',
  [ActionCost.Three]: 'rules.facet.actionCost.three',
  [ActionCost.Free]: 'rules.facet.actionCost.free',
  [ActionCost.Reaction]: 'rules.facet.actionCost.reaction',
};

/** How each sheet mode is worded. */
export const ACTION_MODE_MESSAGES: Readonly<Record<ActionMode, string>> = {
  [ActionMode.Encounter]: 'rules.facet.mode.encounter',
  [ActionMode.Exploration]: 'rules.facet.mode.exploration',
  [ActionMode.Downtime]: 'rules.facet.mode.downtime',
};

/** How each way an action comes to be on the list is worded. */
export const ACTION_SOURCE_MESSAGES: Readonly<Record<ActionOriginKind, string>> = {
  [ActionOriginKind.Basic]: 'rules.actions.source.basic',
  [ActionOriginKind.Skill]: 'rules.actions.source.skill',
  [ActionOriginKind.Granted]: 'rules.actions.source.granted',
  [ActionOriginKind.Item]: 'rules.actions.source.item',
};

/** What an item action shows of the resource it spends, by the kind of resource. */
export const ACTION_RESOURCE_MESSAGES: Readonly<Record<ActionResourceKind, string>> = {
  [ActionResourceKind.Quantity]: 'rules.actions.resource.quantity',
  [ActionResourceKind.Charges]: 'rules.actions.resource.charges',
  [ActionResourceKind.Uses]: 'rules.actions.resource.uses',
};

/** How each status is worded. */
export const ACTION_STATUS_MESSAGES: Readonly<Record<ActionStatus, string>> = {
  [ActionStatus.Available]: 'rules.actions.status.available',
  [ActionStatus.Conditional]: 'rules.actions.status.conditional',
  [ActionStatus.Unavailable]: 'rules.actions.status.unavailable',
};

/** How a variable cost is worded, by the action count it starts at and the one it runs to. Only the ranges drawn. */
export const ACTION_RANGE_MESSAGES: Readonly<Partial<Record<ActionCost, Readonly<Partial<Record<number, string>>>>>> = {
  [ActionCost.One]: { 2: 'rules.actions.costRange.oneToTwo', 3: 'rules.actions.costRange.oneToThree' },
  [ActionCost.Two]: { 3: 'rules.actions.costRange.twoToThree' },
};

const TWO_ACTIONS = 2;
const THREE_ACTIONS = 3;

/** The cost an action count is drawn as. */
export const ACTION_COUNT_COSTS: ReadonlyMap<number, ActionCost> = new Map([
  [TWO_ACTIONS, ActionCost.Two],
  [THREE_ACTIONS, ActionCost.Three],
]);

/** How each kind of action, a subtab of the Actions tab, is worded. */
export const ACTION_CATEGORY_MESSAGES: Readonly<Record<ActionCategory, string>> = {
  [ActionCategory.Strikes]: 'rules.actions.category.strikes',
  [ActionCategory.Spells]: 'rules.actions.category.spells',
  [ActionCategory.Innate]: 'rules.actions.category.innate',
  [ActionCategory.Items]: 'rules.actions.category.items',
  [ActionCategory.Granted]: 'rules.actions.category.granted',
  [ActionCategory.Basic]: 'rules.actions.category.basic',
};
