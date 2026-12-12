import { EffectStatusKind } from '@pioneer/rules/engine';
import type { AdjustedCheck } from '@pioneer/rules/rule-elements';
import type { ConditionEnding } from '@pioneer/rules/sdk';

/** Message keys the entry preview renders with, spelled out so the key check sees them. */
export const EntryPreviewMessage = {
  Level: 'rules.entryPreview.level',
  Effects: 'rules.entryPreview.effects',
  /** The label of the rank pick. */
  CastAt: 'rules.entryPreview.castAt',
  /** "3rd rank": an option of the rank pick. */
  Rank: 'rules.entryPreview.rank',
  NoEffects: 'rules.entryPreview.noEffects',
  Effect: 'rules.entryPreview.effect',
  EffectMarked: 'rules.entryPreview.effectMarked',
  /** A bonus or penalty line, then the entries whose `AdjustModifier` changed its value. */
  EffectAdjusted: 'rules.entryPreview.effectAdjusted',
  LoadFailed: 'rules.entryPreview.loadFailed',
  NotFound: 'rules.entryPreview.notFound',
  Open: 'rules.entryPreview.open',
  /** "Perception set to 20": a Change that pins a statistic. */
  EffectSet: 'rules.entryPreview.effectSet',
  /** "Gains Darkvision (precise, 60 feet)": a sense the entry gives, with its acuity and range if it has one. */
  EffectSense: 'rules.entryPreview.effectSense',
  /** "Temporary Hit Points 10". */
  EffectTempHp: 'rules.entryPreview.effectTempHp',
  /** "Fast healing 5 (switched off by fire)". */
  EffectFastHealing: 'rules.entryPreview.effectFastHealing',
  /** "Regeneration 15 (switched off by acid)". */
  EffectRegeneration: 'rules.entryPreview.effectRegeneration',
  /** "Becomes Large". */
  EffectSizeTo: 'rules.entryPreview.effectSizeTo',
  /** "Two sizes larger". */
  EffectSizeLarger: 'rules.entryPreview.effectSizeLarger',
  /** "One size smaller". */
  EffectSizeSmaller: 'rules.entryPreview.effectSizeSmaller',
  /** "Takes a battle form (Large)". */
  EffectBattleForm: 'rules.entryPreview.effectBattleForm',
  /** "Gains traits: holy". */
  EffectActorTraits: 'rules.entryPreview.effectActorTraits',
  /** "Gains a jaws Strike: 1d8 piercing (finesse)": an attack the entry gives, with its damage, traits and range. */
  EffectStrike: 'rules.entryPreview.effectStrike',
  /** "Your Strikes gain the holy trait": a trait, material or property rune the entry gives Strikes. */
  EffectAdjustStrikeList: 'rules.entryPreview.effectAdjustStrikeList',
  /** "Your Strikes' reach increased by 5 ft": a change to the reach or range increment of Strikes. */
  EffectAdjustStrikeNumber: 'rules.entryPreview.effectAdjustStrikeNumber',
  /** "Adds a note to Strike damage rolls (Flare), on a success": a note shown with the targeted rolls. */
  EffectNote: 'rules.entryPreview.effectNote',
  /** "Adds 2d6 fire damage on Strike damage rolls": dice the element adds, changes, retypes or splashes. */
  EffectDamageDice: 'rules.entryPreview.effectDamageDice',
  /** "A success becomes one degree better on Fortitude checks". */
  EffectDegreeAdjustment: 'rules.entryPreview.effectDegreeAdjustment',
  /** "Fortune: roll twice, keep the higher, on Skill checks". */
  EffectRollTwice: 'rules.entryPreview.effectRollTwice',
  /** "Adds 1 to the number of damage dice on Strike damage rolls". */
  EffectDamageAlteration: 'rules.entryPreview.effectDamageAlteration',
  /** "Critical specialization effect of the weapon group". */
  EffectCriticalSpecialization: 'rules.entryPreview.effectCriticalSpecialization',
  /** A rule element the summary does not cover yet, with the element's name. */
  EffectNotSummarised: 'rules.entryPreview.effectNotSummarised',
  /** The heading over what each value of a condition means. */
  Values: 'rules.entryPreview.values',
  /** "Value 2": the label of one stage. */
  Stage: 'rules.entryPreview.stage',
  /** The heading over the ways a held condition ends. */
  Endings: 'rules.entryPreview.endings',
  /** "DC 12": a recovery check at the value the character holds. */
  EndingDc: 'rules.entryPreview.endingDc',
  /** "Fortitude +7": a statistic the recovery check may be rolled with, and the modifier the character rolls at. */
  EndingAgainst: 'rules.entryPreview.endingAgainst',
  /** Leads the action that ends a condition. */
  EndingAction: 'rules.entryPreview.endingAction',
  /** The heading over what the character has that ends or eases the condition. */
  EaseOptions: 'rules.entryPreview.easeOptions',
  /** "Lowers it by 2": what an option does to the condition. */
  EaseLower: 'rules.entryPreview.easeLower',
  /** "Removes it": what an option does to the condition. */
  EaseRemove: 'rules.entryPreview.easeRemove',
  /** "Counteracts it": what an option does where it states no rank. */
  EaseCounteract: 'rules.entryPreview.easeCounteract',
  /** "Counteracts it at 3rd rank": what an option does where it states a rank. */
  EaseCounteractRanked: 'rules.entryPreview.easeCounteractRanked',
  /** "2 left": how many casts, uses or items remain. */
  EaseLeft: 'rules.entryPreview.easeLeft',
  /** Marks an option the character cannot use now. */
  EaseUnavailable: 'rules.entryPreview.easeUnavailable',
} as const;

/** What each kind of check an `AdjustDegreeOfSuccess` is limited to is called. */
export const CHECK_TYPE_MESSAGES: Readonly<Record<AdjustedCheck, string>> = {
  skill: 'rules.entryPreview.check.skill',
  save: 'rules.entryPreview.check.save',
};

/** What each kind of ending is called over its text. */
export const ENDING_KIND_MESSAGES: Readonly<Record<ConditionEnding['kind'], string>> = {
  automatic: 'rules.entryPreview.endingKind.automatic',
  check: 'rules.entryPreview.endingKind.check',
  action: 'rules.entryPreview.endingKind.action',
  others: 'rules.entryPreview.endingKind.others',
  source: 'rules.entryPreview.endingKind.source',
};

/** The status a line that does not simply count is marked with. */
export type MarkedEffectStatus = Exclude<EffectStatusKind, typeof EffectStatusKind.Applied>;

export const EFFECT_STATUS_MESSAGES: Readonly<Record<MarkedEffectStatus, string>> = {
  [EffectStatusKind.Suppressed]: 'rules.breakdown.status.suppressed',
  [EffectStatusKind.Conditional]: 'rules.breakdown.status.conditional',
  [EffectStatusKind.Inactive]: 'rules.breakdown.status.inactive',
  [EffectStatusKind.Failed]: 'rules.breakdown.status.failed',
};
