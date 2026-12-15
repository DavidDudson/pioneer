import { EffectChange, EffectStatusKind, SpecializationKind } from '@pioneer/rules/engine';
import type {
  CriticalSpecializationEffect,
  DamageAlterationEffect,
  DamageDiceEffect,
  DegreeAdjustmentEffect,
  EffectStatus,
  NoteEffect,
  RollTwiceEffect,
} from '@pioneer/rules/engine';
import {
  DamageProperty,
  ModifierTarget,
  NumericAlterationMode,
  RollKept,
  RuleNumber,
} from '@pioneer/rules/rule-elements';
import {
  ContentId,
  ContentText,
  DamageType,
  DegreeChange,
  DegreeOfSuccess,
  DiceCount,
  DieSize,
  ModifierType,
  RichText,
} from '@pioneer/rules/sdk';

import { line } from '../testing/breakdown-fixtures';
import type { PreviewEffect } from './entry-preview';
import type { FIREBALL } from './entry-preview.fixtures';

type RollLine =
  | NoteEffect
  | DamageDiceEffect
  | DegreeAdjustmentEffect
  | RollTwiceEffect
  | DamageAlterationEffect
  | CriticalSpecializationEffect;

/** A line without what every line has, which the fixture fills in. */
type Bare<Line> = Line extends RollLine ? Omit<Line, 'rule' | 'label' | 'origin' | 'status'> : never;

/** What a roll element's line holds besides what every line does. */
export type RollElementLine = Bare<RollLine>;

const DAMAGE = ModifierTarget.parse('strike-damage');

/** Two fire dice on Strike damage; spread it to change what a test is about. */
export const DICE_LINE = {
  change: EffectChange.DamageDice,
  targets: [DAMAGE],
  dice: DiceCount.parse(2),
  die: DieSize.D6,
  damageType: DamageType.Fire,
  category: undefined,
  critical: false,
  ignoresResistance: false,
  perWeaponDie: false,
  retype: undefined,
} satisfies RollElementLine;

/** A success one degree better on saves. */
export const DEGREE_LINE = {
  change: EffectChange.DegreeAdjustment,
  targets: [ModifierTarget.parse('saving-throw')],
  adjustment: { success: DegreeChange.OneDegreeBetter },
  checkType: undefined,
} satisfies RollElementLine;

/** Fortune on skill checks. */
export const ROLL_TWICE_LINE = {
  change: EffectChange.RollTwice,
  targets: [ModifierTarget.parse('skill-check')],
  keep: RollKept.Higher,
} satisfies RollElementLine;

/** One more damage die on Strike damage. */
export const ALTERATION_LINE = {
  change: EffectChange.DamageAlteration,
  targets: [DAMAGE],
  alteration: { property: DamageProperty.DiceNumber, mode: NumericAlterationMode.Add, value: RuleNumber.parse(1) },
} satisfies RollElementLine;

/** A titled note on a success of Strike damage. */
export const NOTE_LINE = {
  change: EffectChange.Note,
  targets: [DAMAGE],
  title: ContentText.parse('Flare'),
  text: RichText.parse([{ type: 'paragraph', content: [{ type: 'text', text: 'The target is dazzled.' }] }]),
  outcome: [DegreeOfSuccess.Success],
} satisfies RollElementLine;

/** The critical specialization effect of the weapon group. */
export const SPECIALIZATION_LINE = {
  change: EffectChange.CriticalSpecialization,
  kind: SpecializationKind.Group,
} satisfies RollElementLine;

/** A roll element's line, with the names its caller found for its targets and how it counts. */
export function rollPreviewEffect(
  entryId: typeof FIREBALL,
  options: {
    readonly element: RollElementLine;
    readonly targets?: ReadonlyArray<string>;
    readonly status?: EffectStatus;
  },
): PreviewEffect {
  const entry = ContentId.parse(entryId);
  const { modifier } = line(entry, { type: ModifierType.Status, value: 0 });

  const effect: PreviewEffect = {
    statistic: undefined,
    line: {
      rule: modifier.id,
      label: modifier.label,
      origin: modifier.origin,
      status: options.status ?? { kind: EffectStatusKind.Applied },
      ...options.element,
    },
  };

  return options.targets === undefined ? effect : { ...effect, targets: options.targets };
}
