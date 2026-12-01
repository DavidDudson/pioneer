import type { FormulaValue, TextPosition } from '@pioneer/rules/formula';
import type { PredicateSummary } from '@pioneer/rules/predicate';
import type {
  ChangeMode,
  ContentId,
  DamageAdjustmentSubject,
  DamageAmount,
  DamageException,
  DamageType,
  FastHealingType,
  Feet,
  HitPoints,
  Immunity,
  ModifierType,
  NumericAlterationMode,
  Origin,
  RuleElementKey,
  RuleNumber,
  Selector,
  SenseAcuity,
  Size,
  SizeSteps,
  Slug,
  StrikeProperty,
  Trait,
  TraitAlterationMode,
  WeaponCategory,
  WeaponDamage,
} from '@pioneer/rules/sdk';
import type { MessageDescriptor, ValueOf } from '@pioneer/shared/kernel';

import type { ModifierLabel, OverridePhase, SuppressionReason } from './breakdown';
import type { RuleId } from './rule-in-play';

/** Whether an effect is what an entry would do if taken, equipped, cast or gained, or what it is doing now. */
export const EffectMode = { WouldApply: 'would-apply', Applying: 'applying' } as const;

export type EffectMode = ValueOf<typeof EffectMode>;

export const EffectChange = {
  Bonus: 'bonus',
  Penalty: 'penalty',
  Set: 'set',
  Weakness: 'weakness',
  Resistance: 'resistance',
  Immunity: 'immunity',
  Sense: 'sense',
  TempHp: 'temp-hp',
  Recovery: 'recovery',
  Size: 'size',
  BattleForm: 'battle-form',
  ActorTraits: 'actor-traits',
  Strike: 'strike',
  AdjustStrike: 'adjust-strike',
  NotSummarised: 'not-summarised',
} as const;

export type EffectChange = ValueOf<typeof EffectChange>;

export const EffectStatusKind = {
  Applied: 'applied',
  Suppressed: 'suppressed',
  Conditional: 'conditional',
  Inactive: 'inactive',
  Failed: 'failed',
} as const;

export type EffectStatusKind = ValueOf<typeof EffectStatusKind>;

/**
 * Whether a line counts, as the breakdown (or the defences and senses) say. A statistic's line that a better one of its
 * type, an `AdjustModifier` or a battle form overrides is suppressed, as is a set override a later one replaced, and a
 * weakness, resistance or sense a better one beats. `by` is undefined when the engine does not name what beat it.
 */
export type EffectStatus =
  | { readonly kind: typeof EffectStatusKind.Applied }
  | {
      readonly kind: typeof EffectStatusKind.Suppressed;
      readonly by: RuleId | undefined;
      readonly reason: SuppressionReason;
    }
  /** The predicate depends on facts nobody supplied; `summary` words when it would hold. */
  | { readonly kind: typeof EffectStatusKind.Conditional; readonly summary: PredicateSummary | undefined }
  | { readonly kind: typeof EffectStatusKind.Inactive }
  | {
      readonly kind: typeof EffectStatusKind.Failed;
      readonly error: MessageDescriptor;
      readonly position: TextPosition | undefined;
    };

/** What every line says of the rule element that gives it. */
interface LineBase {
  readonly rule: RuleId;
  readonly label: ModifierLabel;
  readonly origin: Origin;
  readonly status: EffectStatus;
}

/** A typed bonus or penalty on one statistic, with the value the breakdown shows (undefined when it failed). */
export interface ModifierEffect extends LineBase {
  readonly change: typeof EffectChange.Bonus | typeof EffectChange.Penalty;
  readonly selector: Selector;
  readonly type: ModifierType;
  readonly value: FormulaValue | undefined;
  /** The `AdjustModifier`s that changed the value. */
  readonly adjustedBy: ReadonlyArray<RuleId>;
}

/** A `Change` on one statistic: what it did to the value, in the phase it acts in. */
export interface SetEffect extends LineBase {
  readonly change: typeof EffectChange.Set;
  readonly selector: Selector;
  readonly mode: ChangeMode;
  readonly phase: OverridePhase;
  /** The change's own value; undefined when it failed. */
  readonly value: RuleNumber | undefined;
  /** The value before this line, and after it. */
  readonly replaced: FormulaValue;
  readonly result: FormulaValue;
}

/** A weakness or resistance to a damage type or group. */
export interface DamageAdjustmentEffect extends LineBase {
  readonly change: typeof EffectChange.Weakness | typeof EffectChange.Resistance;
  readonly damage: DamageAdjustmentSubject;
  /** Undefined only when the line failed. */
  readonly value: DamageAmount | undefined;
  readonly exceptions: ReadonlyArray<DamageException>;
}

export interface ImmunityEffect extends LineBase {
  readonly change: typeof EffectChange.Immunity;
  readonly immunity: Immunity;
}

/** A sense, with the acuity and range it is given as written, Foundry's defaults applied. */
export interface SenseEffect extends LineBase {
  readonly change: typeof EffectChange.Sense;
  readonly sense: ContentId;
  readonly acuity: SenseAcuity;
  /** Absent when the sense reaches as far as the character can perceive. */
  readonly range?: Feet;
}

/** Temporary Hit Points; `amount` is undefined when the formula has no value. */
export interface TempHitPointsEffect extends LineBase {
  readonly change: typeof EffectChange.TempHp;
  readonly amount: HitPoints | undefined;
}

/** Fast healing or regeneration, which damage of the `deactivatedBy` types switches off. */
export interface RecoveryEffect extends LineBase {
  readonly change: typeof EffectChange.Recovery;
  readonly type: ValueOf<typeof FastHealingType>;
  readonly amount: HitPoints | undefined;
  readonly deactivatedBy: ReadonlyArray<DamageType>;
}

/** A change of size: to a named size, or by that many steps (1 is one larger). */
export interface SizeEffect extends LineBase {
  readonly change: typeof EffectChange.Size;
  readonly to: Size | SizeSteps;
  readonly maximumSize?: Size;
}

/** A battle form; the size it gives is named when it names one. */
export interface BattleFormEffect extends LineBase {
  readonly change: typeof EffectChange.BattleForm;
  readonly size?: Size;
}

/** Traits the character gains and loses; a removal wins over an addition. */
export interface ActorTraitsEffect extends LineBase {
  readonly change: typeof EffectChange.ActorTraits;
  readonly added: ReadonlyArray<Trait>;
  readonly removed: ReadonlyArray<Trait>;
}

/** An attack the entry gives the character: the fist, or one of its own (claws, jaws). */
export interface StrikeEffect extends LineBase {
  readonly change: typeof EffectChange.Strike;
  /** Whether it is the character's fist, whose traits and damage are the fist's. */
  readonly fist: boolean;
  /** The Strike's slug; `fist` for the fist. */
  readonly slug: Slug;
  readonly category: WeaponCategory;
  readonly traits: ReadonlyArray<Trait>;
  readonly damage: WeaponDamage;
  /** The range increment of a ranged attack; absent for a melee one. */
  readonly range?: Feet;
}

/** Which Strikes an adjustment reaches. */
export const StrikeReach = { All: 'all', Some: 'some', Etched: 'etched' } as const;

export type StrikeReach = ValueOf<typeof StrikeReach>;

/** A change to the character's Strikes: a trait, material or rune they count as having, or their reach or range. */
export interface AdjustStrikeEffect extends LineBase {
  readonly change: typeof EffectChange.AdjustStrike;
  readonly property: StrikeProperty;
  readonly mode: TraitAlterationMode | NumericAlterationMode;
  /** A trait or a slug (a material, a property rune), or the number a reach or range increment changes by; undefined when it failed. */
  readonly value: Trait | Slug | RuleNumber | undefined;
  readonly reach: StrikeReach;
}

/** A rule element the summary does not cover yet: said so, rather than left out. */
export interface NotSummarisedEffect extends Omit<LineBase, 'status'> {
  readonly change: typeof EffectChange.NotSummarised;
  readonly element: RuleElementKey;
}

/** One concrete effect of an entry on a character; rendering it to text is the UI's job. */
export type EffectLine =
  | ModifierEffect
  | SetEffect
  | DamageAdjustmentEffect
  | ImmunityEffect
  | SenseEffect
  | TempHitPointsEffect
  | RecoveryEffect
  | SizeEffect
  | BattleFormEffect
  | ActorTraitsEffect
  | StrikeEffect
  | AdjustStrikeEffect
  | NotSummarisedEffect;
