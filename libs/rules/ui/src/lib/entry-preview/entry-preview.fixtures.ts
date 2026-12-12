import { EffectChange, EffectStatusKind } from '@pioneer/rules/engine';
import type { EffectLine, EffectStatus, SenseEffect } from '@pioneer/rules/engine';
import { FormulaValue } from '@pioneer/rules/formula';
import { RuleElementKey } from '@pioneer/rules/rule-elements';
import {
  ConditionValue,
  ContentId,
  contentId,
  ContentLevel,
  ContentText,
  DamageAmount,
  DamageException,
  EntrySlug,
  Feet,
  ModifierType,
  PackId,
  RichText,
  Selector,
  SourceRef,
  SpellRank,
  Trait,
} from '@pioneer/rules/sdk';

import { line } from '../testing/breakdown-fixtures';
import { EaseEffect } from './entry-preview';
import type { EntryPreview, EntryPreviews, PreviewEffect } from './entry-preview';

const SPELL_LEVEL = ContentLevel.parse(3);

export const FIREBALL = contentId(PackId.parse('player-core'), EntrySlug.parse('spell:fireball'));

/** Fireball as a preview shows it: two paragraphs, of which the card keeps the first. */
export const FIREBALL_PREVIEW: EntryPreview = {
  name: ContentText.parse('Fireball'),
  level: SPELL_LEVEL,
  traits: [Trait.parse('concentrate'), Trait.parse('fire'), Trait.parse('manipulate')],
  summary: RichText.parse([
    { type: 'paragraph', content: [{ type: 'text', text: 'A roaring blast of fire burns creatures in the area.' }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'Heightened: the damage increases by 2d6.' }] },
  ]),
  sources: [SourceRef.parse({ kind: 'book', book: 'player-core', page: 326 })],
};

export const DARKVISION = contentId(PackId.parse('player-core'), EntrySlug.parse('sense:darkvision'));

const CLUMSY = contentId(PackId.parse('player-core'), EntrySlug.parse('condition:clumsy'));

/** Clumsy 2 on a character: the entry with its value, and the statistics it lowers by that value. */
interface ModifierOptions {
  readonly statistic: string;
  readonly selector: string;
  readonly value: number;
  readonly status?: EffectStatus;
}

/** A bonus or penalty an entry has on one statistic, as the engine summarises it. */
export function modifierPreviewEffect(entryId: typeof FIREBALL, options: ModifierOptions): PreviewEffect {
  const { statistic, selector, value, status } = options;
  const entry = ContentId.parse(entryId);
  const { modifier, adjustedBy } = line(entry, { type: ModifierType.Status, value });

  return {
    statistic,
    line: {
      change: value < 0 ? EffectChange.Penalty : EffectChange.Bonus,
      rule: modifier.id,
      label: modifier.label,
      origin: modifier.origin,
      selector: Selector.parse(selector),
      type: ModifierType.Status,
      value: FormulaValue.parse(value),
      adjustedBy,
      status: status ?? { kind: EffectStatusKind.Applied },
    },
  };
}

/** A sense an entry gives, with the name its caller found for it. */
export function sensePreviewEffect(
  entryId: typeof FIREBALL,
  options: { readonly name?: string; readonly range?: number },
): PreviewEffect {
  const entry = ContentId.parse(entryId);
  const { modifier } = line(entry, { type: ModifierType.Status, value: 0 });

  const sense: SenseEffect = {
    change: EffectChange.Sense,
    rule: modifier.id,
    label: modifier.label,
    origin: modifier.origin,
    status: { kind: EffectStatusKind.Applied },
    sense: ContentId.parse(DARKVISION),
    acuity: 'precise',
  };

  const effect: PreviewEffect = {
    statistic: undefined,
    line: options.range === undefined ? sense : { ...sense, range: Feet.parse(options.range) },
  };

  return options.name === undefined ? effect : { ...effect, sense: options.name };
}

const RESISTANCE = DamageAmount.parse(5);

/** A resistance to physical damage with exceptions, with the names its caller found for them. */
export function resistancePreviewEffect(
  entryId: typeof FIREBALL,
  options: { readonly exceptions: ReadonlyArray<string>; readonly names?: ReadonlyArray<string> },
): PreviewEffect {
  const entry = ContentId.parse(entryId);
  const { modifier } = line(entry, { type: ModifierType.Status, value: 0 });

  const effect: PreviewEffect = {
    statistic: undefined,
    line: {
      change: EffectChange.Resistance,
      rule: modifier.id,
      label: modifier.label,
      origin: modifier.origin,
      status: { kind: EffectStatusKind.Applied },
      damage: 'physical',
      value: RESISTANCE,
      exceptions: options.exceptions.map((exception) => DamageException.parse(exception)),
    },
  };

  return options.names === undefined ? effect : { ...effect, exceptions: options.names };
}

/** What every line says of the rule that gives it: here, an applied rule of the entry. */
type LineBase = Pick<EffectLine, 'rule' | 'label' | 'origin'> & { readonly status: EffectStatus };

/** A line for temporary Hit Points, recovery, size, a battle form or traits, built on an applied rule of the entry. */
export function vitalPreviewEffect(
  entryId: typeof FIREBALL,
  make: (base: LineBase) => EffectLine,
  names: Pick<PreviewEffect, 'added' | 'removed'> = {},
): PreviewEffect {
  const entry = ContentId.parse(entryId);
  const { modifier } = line(entry, { type: ModifierType.Status, value: 0 });

  const base: LineBase = {
    rule: modifier.id,
    label: modifier.label,
    origin: modifier.origin,
    status: { kind: EffectStatusKind.Applied },
  };

  return { statistic: undefined, line: make(base), ...names };
}

/** A rule element the engine's summary does not cover yet. */
export function notSummarisedPreviewEffect(entryId: typeof FIREBALL): PreviewEffect {
  const entry = ContentId.parse(entryId);
  const { modifier } = line(entry, { type: ModifierType.Status, value: 0 });

  return {
    statistic: undefined,
    line: {
      change: EffectChange.NotSummarised,
      rule: modifier.id,
      label: modifier.label,
      origin: modifier.origin,
      element: RuleElementKey.ChoiceSet,
    },
  };
}

export const CLUMSY_PREVIEW: EntryPreview = {
  name: ContentText.parse('Clumsy'),
  level: undefined,
  traits: [],
  summary: RichText.parse([
    {
      type: 'paragraph',
      content: [{ type: 'text', text: 'Your movements become clumsy and inexact. Clumsy always includes a value.' }],
    },
  ]),
  sources: [SourceRef.parse({ kind: 'book', book: 'player-core', page: 442 })],
  value: ConditionValue.parse(2),
  effects: [
    modifierPreviewEffect(CLUMSY, { statistic: 'Armor Class', selector: 'ac', value: -2 }),
    modifierPreviewEffect(CLUMSY, { statistic: 'Reflex', selector: 'reflex', value: -2 }),
  ],
};

/** Previews that hold fireball and nothing else. */
export const FIREBALL_PREVIEWS: EntryPreviews = {
  preview: (id): EntryPreview | undefined => (id === FIREBALL ? FIREBALL_PREVIEW : undefined),
};

const COUNTERACT_RANK = SpellRank.parse(3);
const ENDING_SOURCE_NAME = ContentText.parse('Treat Condition');

function endingText(text: string): RichText {
  return RichText.parse([{ type: 'paragraph', content: [{ type: 'text', text }] }]);
}

/** Clumsy 2 with the ways it ends: the check at its value, an action anyone can take, and what the character has to ease it. */
export const CLUMSY_ENDINGS_ONLY_PREVIEW: EntryPreview = {
  ...CLUMSY_PREVIEW,
  endings: [
    {
      kind: 'automatic',
      text: endingText('At the end of your turn, the value of your clumsy condition drops by 1.'),
      against: [],
    },
    {
      kind: 'check',
      text: endingText('A flat check ends the condition.'),
      dc: 12,
      against: [
        { name: 'Fortitude', modifier: 7 },
        { name: 'Will', modifier: -1 },
      ],
    },
    {
      kind: 'action',
      text: endingText('You can spend an action to steady yourself.'),
      action: { id: ContentId.parse(CLUMSY), name: ContentText.parse('Steady') },
      against: [],
    },
    {
      kind: 'others',
      text: endingText('A spell or ability that restores coordination can lower or remove it.'),
      against: [],
    },
  ],
};

/** The same, with what the character has to ease it: a spell, a consumable it ran out of, a counteract. */
export const CLUMSY_ENDINGS_PREVIEW: EntryPreview = {
  ...CLUMSY_ENDINGS_ONLY_PREVIEW,
  easeOptions: [
    {
      source: { id: ContentId.parse(FIREBALL), name: ENDING_SOURCE_NAME },
      effect: EaseEffect.Lower,
      by: 1,
      available: true,
      left: 2,
    },
    {
      source: { id: ContentId.parse(CLUMSY), name: ContentText.parse('Restoring Tonic') },
      effect: EaseEffect.Remove,
      available: false,
      left: 0,
    },
    {
      source: { id: ContentId.parse(FIREBALL), name: ContentText.parse('Soothe') },
      effect: EaseEffect.Counteract,
      rank: COUNTERACT_RANK,
      available: true,
    },
  ],
};

/** Clumsy for a reader who lacks it: its entry and the ways it ends at its base, with no value, effects or options to ease it. */
export const CLUMSY_NOT_HELD_PREVIEW: EntryPreview = {
  name: CLUMSY_PREVIEW.name,
  level: undefined,
  traits: CLUMSY_PREVIEW.traits,
  summary: CLUMSY_PREVIEW.summary,
  sources: CLUMSY_PREVIEW.sources,
  endings: [
    {
      kind: 'automatic',
      text: endingText('At the end of your turn, the value of your clumsy condition drops by 1.'),
      against: [],
    },
    {
      kind: 'action',
      text: endingText('You can spend an action to steady yourself.'),
      action: { id: ContentId.parse(CLUMSY), name: ContentText.parse('Steady') },
      against: [],
    },
  ],
};

/** The id the clumsy fixtures stand for, as a reference to it names it. */
export const CLUMSY_ID = ContentId.parse(CLUMSY);

function para(text: string): RichText {
  return endingText(text);
}

/** Clumsy as any reader sees it: one rule that scales with the value. */
export const CLUMSY_FORMULA_PREVIEW: EntryPreview = {
  ...CLUMSY_NOT_HELD_PREVIEW,
  valued: true,
  values: {
    kind: 'formula',
    text: para('You take a status penalty equal to the value to Dexterity-based rolls and DCs.'),
  },
};

const THIRD = ConditionValue.parse(3);
const FOURTH = ConditionValue.parse(4);

/** Dying held at 2: every value listed, with the held one marked. */
export const DYING_STAGES_PREVIEW: EntryPreview = {
  ...CLUMSY_NOT_HELD_PREVIEW,
  name: ContentText.parse('Dying'),
  valued: true,
  value: ConditionValue.parse(2),
  values: {
    kind: 'staged',
    stages: [
      { value: ConditionValue.parse(1), text: para('You are unconscious and make a recovery check each turn.') },
      { value: ConditionValue.parse(2), text: para('You are unconscious and the recovery check DC is higher.') },
      { value: THIRD, text: para('You are unconscious and close to death.') },
      { value: FOURTH, text: para('You die.') },
    ],
  },
};
