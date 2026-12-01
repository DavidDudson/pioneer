import type { ValueOf } from '@pioneer/shared/kernel';
import * as z from 'zod';

import { ContentId, Slug } from './content-id';
import { ConditionValue } from './origin';
import { ModifierTargets, ruleElementBase, RuleElementKey } from './rule-element-base';
import { CriticalDuration, CriticalSave, CriticalTrigger } from './rule-element-critical-effect';
import { Feet, Modifier } from './units';

export const HitEffectKind = {
  Condition: 'condition',
  Effect: 'effect',
  SpeedPenalty: 'speed-penalty',
  AttackPenalty: 'attack-penalty',
  NoStep: 'no-step',
  DifficultTerrain: 'difficult-terrain',
} as const;

export type HitEffectKind = ValueOf<typeof HitEffectKind>;

/** The condition `condition` (frightened, off-guard, dazzled) on the target, at `value` when it is valued. */
const ConditionOnTarget = z.strictObject({
  kind: z.literal(HitEffectKind.Condition),
  condition: Slug,
  value: ConditionValue.optional(),
});

/** The effect entry `effect` on the target, for the element's `duration`. */
const EffectOnTarget = z.strictObject({ kind: z.literal(HitEffectKind.Effect), effect: ContentId });

/** The target's Speeds are `penalty` feet lower. */
const SpeedPenaltyOnTarget = z.strictObject({ kind: z.literal(HitEffectKind.SpeedPenalty), penalty: Feet });

/** A `penalty` (negative) to the target's attack rolls. */
const AttackPenaltyOnTarget = z.strictObject({ kind: z.literal(HitEffectKind.AttackPenalty), penalty: Modifier });

/** The target cannot Step. */
const NoStepOnTarget = z.strictObject({ kind: z.literal(HitEffectKind.NoStep) });

/** The target's space is difficult terrain. */
const DifficultTerrainOnTarget = z.strictObject({ kind: z.literal(HitEffectKind.DifficultTerrain) });

/**
 * What a Strike `selectors` reach does to its target after a hit: a condition or a timed effect (frightened 1, off-guard),
 * a Speed or attack penalty, no Step, difficult terrain. It happens on any hit unless `trigger` says a critical hit;
 * `duration` says how long it lasts and `save` lets the target prevent it. The Strike only shows it, worded from the
 * fields, so the element holds no text (ADR-0009); the engine applies nothing to the target.
 */
export const HitEffectElement = z.strictObject({
  key: z.literal(RuleElementKey.HitEffect),
  selectors: ModifierTargets,
  effect: z.discriminatedUnion('kind', [
    ConditionOnTarget,
    EffectOnTarget,
    SpeedPenaltyOnTarget,
    AttackPenaltyOnTarget,
    NoStepOnTarget,
    DifficultTerrainOnTarget,
  ]),
  trigger: z.enum(CriticalTrigger).optional(),
  duration: CriticalDuration.optional(),
  save: CriticalSave.optional(),
  ...ruleElementBase,
});

export type HitEffectElement = z.infer<typeof HitEffectElement>;
