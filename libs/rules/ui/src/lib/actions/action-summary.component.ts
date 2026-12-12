import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { ActionIcon, HeadingLevel, Stack, Text } from '@pioneer/frontier';
import type { RichText } from '@pioneer/rules/sdk';

import { ChipList } from '../picker-cells/chip-list/chip-list.component';
import type { Chip } from '../picker-cells/chip-list/chip-list.component';
import { RichTextView } from '../rich-text/rich-text.component';
import { StatisticConditions } from '../statistics/statistic-conditions/statistic-conditions.component';
import { ActionRecharge } from './action-recharge.component';
import type { ShownAction } from './action-row.component';
import { ActionsMessage } from './actions-messages';

/** Blocks of the effect the summary shows: its opening, not the whole entry. */
const EFFECT_BLOCKS = 1;

/** A labelled passage of the summary: what the action needs, or when it can be used. */
interface Fact {
  readonly label: string;
  readonly text: RichText;
}

/**
 * The glance an action row opens while the pointer rests on its name or focus is on it: the cost and where the action
 * comes from, its traits, its trigger and requirements, the opening of its effect, and why it can't be used plainly.
 * Presentational: the row passes the action as it is shown.
 *
 * ```html
 * <pio-action-summary [action]="shown" />
 * ```
 */
@Component({
  selector: 'pio-action-summary',
  imports: [ActionIcon, ActionRecharge, ChipList, RichTextView, Stack, StatisticConditions, Text, TranslocoPipe],
  templateUrl: './action-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionSummary {
  public readonly action = input.required<ShownAction>();

  protected readonly level = HeadingLevel.Four;
  protected readonly unapplied = ActionsMessage.SummaryUnapplied;
  /** What an item action spends and has left as a plain badge, then its traits as chips that open their cards. */
  protected readonly badges = computed((): ReadonlyArray<Chip> => {
    const { resource, line } = this.action();

    return [...(resource === undefined ? [] : [{ label: resource }]), ...line.traits];
  });
  /** The trigger and the requirements, for those the action has. */
  protected readonly facts = computed((): ReadonlyArray<Fact> => {
    const { trigger, requirements } = this.action().line;

    return [
      ...(trigger === undefined ? [] : [{ label: ActionsMessage.SummaryTrigger, text: trigger }]),
      ...(requirements === undefined ? [] : [{ label: ActionsMessage.SummaryRequirements, text: requirements }]),
    ];
  });
  protected readonly effect = computed((): RichText => this.action().line.effect?.slice(0, EFFECT_BLOCKS) ?? []);
}
