import { applicationConfig } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { ModifierType, StatisticKind } from '@pioneer/rules/sdk';

import {
  BREASTPLATE,
  ENTRY_NAMES,
  FIGHTER_AC,
  FIGHTER_WILL,
  GOLEM_FORM,
  IN_DARKNESS,
  line,
  ruleId,
  statistic,
  STATISTIC_NAMES_FIXTURE,
  term,
} from '../testing/breakdown-fixtures';
import { OVERRIDE_STATUSES, PINNED_AC } from '../testing/override-fixtures';
import { BreakdownView } from './breakdown.component';
import { STATISTIC_NAMES } from './reference-names';

type BreakdownStory = StoryObj<BreakdownView>;

const meta: Meta<BreakdownView> = {
  title: 'Rules/Breakdown',
  component: BreakdownView,
  args: { kind: StatisticKind.Dc, entryNames: ENTRY_NAMES },
};

export default meta;

/** Every line status: applied, conditional, suppressed by a better item bonus, inactive and failed. */
export const ArmorClass: BreakdownStory = {
  args: { statistic: FIGHTER_AC },
};

/** Only a base, signed since Will is a check: the terms that give it, and no modifiers. */
export const BaseOnly: BreakdownStory = {
  args: { statistic: FIGHTER_WILL, kind: StatisticKind.Check },
};

/** A condition generated from the predicate, rather than authored. */
export const Conditional: BreakdownStory = {
  args: {
    kind: StatisticKind.Check,
    statistic: statistic('perception', {
      base: [term('@attr.wis', 1), term('@prof.perception', 5)],
      lines: [line(BREASTPLATE, { type: ModifierType.Circumstance, value: 2, status: IN_DARKNESS })],
    }),
  },
};

/** A line an `AdjustModifier` changed says which entry did, beside its value. */
export const Adjusted: BreakdownStory = {
  args: {
    kind: StatisticKind.Check,
    statistic: statistic('ac', {
      base: [term('10', 10)],
      lines: [line(BREASTPLATE, { type: ModifierType.Item, value: 2, adjustedBy: [ruleId(GOLEM_FORM, 1)] })],
    }),
  },
};

/** A GM's set override pins AC to 22, replacing an earlier one; a form's `Change` is not in effect. */
export const Pinned: BreakdownStory = {
  args: { statistic: PINNED_AC },
};

/** `Change`s that are conditional, failed, applied and inactive; the applied downgrade sets the base. */
export const OverrideStatuses: BreakdownStory = {
  args: { statistic: OVERRIDE_STATUSES },
};

/** With no entry names, lines show their entry ids. */
export const WithoutNames: BreakdownStory = {
  args: { statistic: FIGHTER_AC, entryNames: new Map() },
};

/** A reference reads as the name of the statistic or attribute behind it, never as `@prof.save.will`. */
export const NamedReferences: BreakdownStory = {
  args: { statistic: FIGHTER_WILL, kind: StatisticKind.Check },
  decorators: [applicationConfig({ providers: [{ provide: STATISTIC_NAMES, useValue: STATISTIC_NAMES_FIXTURE }] })],
};

/** A reference no statistic names stays as written, so nothing goes blank. */
export const UnnamedReference: BreakdownStory = {
  args: { statistic: FIGHTER_WILL, kind: StatisticKind.Check },
};
