import type { TranslocoService } from '@jsverse/transloco';
import type { LocaleFormat } from '@pioneer/frontier';
import { EffectChange, EffectStatusKind } from '@pioneer/rules/engine';
import type {
  CriticalSpecializationEffect,
  DamageAlterationEffect,
  DamageDiceEffect,
  DegreeAdjustmentEffect,
  EffectLine,
  NoteEffect,
  RollTwiceEffect,
} from '@pioneer/rules/engine';
import { DamageDiceCategory, DamageProperty } from '@pioneer/rules/rule-elements';
import type { DamageType } from '@pioneer/rules/sdk';

import { DAMAGE_TYPE_MESSAGES } from '../rich-text/rich-text-messages';
import { degreeChanges } from '../statistics/statistic-roll/roll-effect-words';
import { DAMAGE_CATEGORY_MESSAGES, NOTE_DEGREE_MESSAGES } from '../strikes/strikes-messages';
import type { PreviewEffect } from './entry-preview';
import { CHECK_TYPE_MESSAGES, EntryPreviewMessage } from './entry-preview-messages';

/** A line of an element that changes rolls. */
export type RollLine =
  | NoteEffect
  | DamageDiceEffect
  | DegreeAdjustmentEffect
  | RollTwiceEffect
  | DamageAlterationEffect
  | CriticalSpecializationEffect;

/** What words a roll line: the translator and the locale's formats. */
export interface RollWords {
  readonly i18n: TranslocoService;
  readonly format: LocaleFormat;
}

/** A message and its parameters, before the line's status is added. */
export interface RollMessage {
  readonly key: string;
  readonly params: Readonly<Record<string, string | number>>;
}

const ROLL_CHANGES: ReadonlySet<EffectChange> = new Set([
  EffectChange.Note,
  EffectChange.DamageDice,
  EffectChange.DegreeAdjustment,
  EffectChange.RollTwice,
  EffectChange.DamageAlteration,
  EffectChange.CriticalSpecialization,
]);

export function isRollLine(line: EffectLine): line is RollLine {
  return ROLL_CHANGES.has(line.change);
}

/** The parameters of the words for dice an element gives. */
interface DiceParams {
  readonly kind: string;
  readonly dice: string | number;
  readonly die: string;
  readonly hasType: string;
  readonly type: string;
  readonly hasCategory: string;
  readonly category: string;
  readonly perDie: string;
  readonly critical: string;
  readonly ignoresResistance: string;
}

/** The parameters of the words for a change to the damage dice. */
interface AlterationParams {
  readonly kind: string;
  readonly type: string;
  readonly value: string;
}

/** What the dice an element gives do: add dice of a die, add more of the dice there, retype them, or splash. */
function diceKind({ die, category, retype }: DamageDiceEffect): string {
  if (die !== undefined) {
    return 'extra';
  }

  if (category === DamageDiceCategory.Splash) {
    return 'splash';
  }

  return retype === undefined ? 'more' : 'retype';
}

/** The rolls a roll element reaches, named as the caller named them, else as written. */
function targetsOf({ targets }: PreviewEffect, written: ReadonlyArray<string>, { format }: RollWords): string {
  return format.list(targets ?? written.map((target) => target.replaceAll('-', ' ')), 'conjunction');
}

function damageTypeOf(type: DamageType | undefined, { i18n }: RollWords): string {
  return type === undefined ? '' : i18n.translate(DAMAGE_TYPE_MESSAGES[type]);
}

/** The parameters for dice an element adds ("2d6 fire"), changes ("2 more dice"), retypes or splashes. */
function diceParams(line: DamageDiceEffect, words: RollWords): DiceParams {
  const kind = line.dice === undefined && line.status.kind === EffectStatusKind.Failed ? 'unknown' : diceKind(line);
  const type = damageTypeOf(line.retype ?? line.damageType, words);
  const { category } = line;

  return {
    kind,
    dice: kind === 'more' ? (line.dice ?? 1) : words.format.number(line.dice ?? 1),
    die: line.die ?? '',
    hasType: type === '' ? 'no' : 'yes',
    type,
    hasCategory: category === undefined ? 'no' : 'yes',
    category: category === undefined ? '' : words.i18n.translate(DAMAGE_CATEGORY_MESSAGES[category]),
    perDie: line.perWeaponDie ? 'yes' : 'no',
    critical: line.critical ? 'yes' : 'no',
    ignoresResistance: line.ignoresResistance ? 'yes' : 'no',
  };
}

/** The parameters for a change to the number of damage dice, or to their type. */
function alterationParams({ alteration }: DamageAlterationEffect, words: RollWords): AlterationParams {
  if (alteration.property === DamageProperty.DamageType) {
    return { kind: 'type', type: damageTypeOf(alteration.value, words), value: '' };
  }

  const value = alteration.value === undefined ? '' : words.format.number(alteration.value);

  return { kind: alteration.mode, type: '', value };
}

/** The message and parameters for a note, dice, a degree, fortune or a specialization. */
export function rollMessage(effect: PreviewEffect, line: RollLine, words: RollWords): RollMessage {
  const { i18n, format } = words;
  const targets = 'targets' in line ? targetsOf(effect, line.targets, words) : '';

  switch (line.change) {
    case EffectChange.Note: {
      return {
        key: EntryPreviewMessage.EffectNote,
        params: {
          targets,
          hasTitle: line.title === undefined ? 'no' : 'yes',
          title: line.title ?? '',
          hasOutcome: line.outcome.length === 0 ? 'no' : 'yes',
          degrees: format.list(
            line.outcome.map((degree) => i18n.translate(NOTE_DEGREE_MESSAGES[degree])),
            'conjunction',
          ),
        },
      };
    }

    case EffectChange.DamageDice: {
      return { key: EntryPreviewMessage.EffectDamageDice, params: { ...diceParams(line, words), targets } };
    }

    case EffectChange.DegreeAdjustment: {
      return {
        key: EntryPreviewMessage.EffectDegreeAdjustment,
        params: {
          changes: degreeChanges(line.adjustment, words),
          targets,
          hasCheck: line.checkType === undefined ? 'no' : 'yes',
          check: line.checkType === undefined ? '' : i18n.translate(CHECK_TYPE_MESSAGES[line.checkType]),
        },
      };
    }

    case EffectChange.RollTwice: {
      return { key: EntryPreviewMessage.EffectRollTwice, params: { keep: line.keep, targets } };
    }

    case EffectChange.DamageAlteration: {
      return { key: EntryPreviewMessage.EffectDamageAlteration, params: { ...alterationParams(line, words), targets } };
    }

    case EffectChange.CriticalSpecialization: {
      return { key: EntryPreviewMessage.EffectCriticalSpecialization, params: { kind: line.kind } };
    }

    default: {
      return line satisfies never;
    }
  }
}
