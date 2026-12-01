import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { injectTranslate, Link, List, ListItem, LocaleFormat, Stack, Text } from '@pioneer/frontier';
import { EffectChange, EffectStatusKind } from '@pioneer/rules/engine';
import type {
  ActorTraitsEffect,
  AdjustStrikeEffect,
  BattleFormEffect,
  DamageAdjustmentEffect,
  EffectLine,
  EffectStatus,
  ImmunityEffect,
  ModifierEffect,
  RecoveryEffect,
  SizeEffect,
  StrikeEffect,
  TempHitPointsEffect,
} from '@pioneer/rules/engine';
import {
  DamageContextSchema,
  DamageGroupSchema,
  DamageTypeSchema,
  FastHealingType,
  SizeSchema,
  SizeSteps,
} from '@pioneer/rules/sdk';
import type { DamageAdjustmentSubject } from '@pioneer/rules/sdk';

import { modifierValue } from '../breakdown/line-words';
import { SIZE_MESSAGES } from '../build-summary/build-summary-messages';
import { ACUITY_MESSAGES } from '../creature-stat-block/creature-stat-block-messages';
import { DAMAGE_CONTEXT_MESSAGES, DAMAGE_GROUP_MESSAGES, DefencesMessage } from '../defences/defences-messages';
import { DAMAGE_TYPE_MESSAGES } from '../rich-text/rich-text-messages';
import { ENTRY_PREVIEWS } from './entry-preview';
import type { PreviewEffect, StatisticLink } from './entry-preview';
import { EFFECT_STATUS_MESSAGES, EntryPreviewMessage } from './entry-preview-messages';
import { isRollLine, rollMessage } from './entry-roll-words';
import type { RollLine } from './entry-roll-words';
import { adjustStrikeWords, strikeWords } from './entry-strike-words';
import type { StrikeWordsContext } from './entry-strike-words';

/** Stands where the statistic's name goes while a line is worded, so the words can be split around it. */
const NAME_MARK = '\uE000';

/** The lines of temporary Hit Points, recovery, size, battle forms, traits and Strikes. */
type VitalLine =
  | TempHitPointsEffect
  | RecoveryEffect
  | SizeEffect
  | BattleFormEffect
  | ActorTraitsEffect
  | StrikeEffect
  | AdjustStrikeEffect;

const VITAL_CHANGES: ReadonlySet<EffectLine['change']> = new Set([
  EffectChange.TempHp,
  EffectChange.Recovery,
  EffectChange.Size,
  EffectChange.BattleForm,
  EffectChange.ActorTraits,
  EffectChange.Strike,
  EffectChange.AdjustStrike,
]);

function isVital(line: EffectLine): line is VitalLine {
  return VITAL_CHANGES.has(line.change);
}

function isVitalOrRoll(line: EffectLine): line is VitalLine | RollLine {
  return isVital(line) || isRollLine(line);
}

/** Which of a line's traits are given and taken: both, only the ones given, or only the ones taken. */
function traitsKind(addedCount: number, removedCount: number): 'both' | 'added' | 'removed' {
  if (addedCount > 0 && removedCount > 0) {
    return 'both';
  }

  return addedCount > 0 ? 'added' : 'removed';
}

/** A worded line: its words around the statistic's name, which links to the breakdown when the page has one. */
export interface EffectText {
  readonly before: string;
  readonly after: string;
  /** The statistic's name and where its breakdown opens; absent when the line has no link. */
  readonly statistic?: { readonly name: string; readonly link: StatisticLink };
}

/**
 * The lines an entry adds to a character's statistics, worded ("Perception -2 status"), or that it adds none. A line
 * that does not count says why. Presentational: the caller finds the lines.
 *
 * ```html
 * <pio-entry-effects [effects]="preview.effects" />
 * ```
 */
@Component({
  selector: 'pio-entry-effects',
  imports: [Link, List, ListItem, Stack, Text, TranslocoPipe],
  templateUrl: './entry-effects.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntryEffectsView {
  public readonly effects = input.required<ReadonlyArray<PreviewEffect>>();

  protected readonly Message = EntryPreviewMessage;

  readonly #i18n = inject(TranslocoService);
  readonly #format = inject(LocaleFormat);
  readonly #messages = injectTranslate();

  readonly #previews = inject(ENTRY_PREVIEWS);

  protected readonly worded = computed((): ReadonlyArray<EffectText> => {
    this.#messages();
    this.#format.locale();

    return this.effects().map((effect) => this.#text(effect));
  });

  /** The line's words, split around its statistic's name when the page links the name. */
  #text(effect: PreviewEffect): EffectText {
    const { statistic, line } = effect;
    const link = statistic !== undefined && 'selector' in line ? this.#previews.statistic?.(line.selector) : undefined;

    if (statistic === undefined || link === undefined) {
      return { before: this.#effect(effect), after: '' };
    }

    const [before = '', after = ''] = this.#effect({ ...effect, statistic: NAME_MARK }).split(NAME_MARK);

    return { before, after, statistic: { name: statistic, link } };
  }

  /** "Perception -2 status", with the reason it doesn't count when it doesn't. */
  #effect(effect: PreviewEffect): string {
    const { statistic, line, sense, exceptions, adjusters } = effect;

    if (isVitalOrRoll(line)) {
      return this.#vitalOrRoll(effect, line);
    }

    switch (line.change) {
      case EffectChange.Bonus:
      case EffectChange.Penalty: {
        return this.#modifier(line, statistic ?? '', adjusters);
      }

      case EffectChange.Set: {
        const value = line.value === undefined ? '' : this.#format.number(line.value);

        return this.#marked(line.status, EntryPreviewMessage.EffectSet, { statistic: statistic ?? '', value });
      }

      case EffectChange.Weakness:
      case EffectChange.Resistance:
      case EffectChange.Immunity: {
        return this.#defence(line, exceptions);
      }

      case EffectChange.Sense: {
        return this.#marked(line.status, EntryPreviewMessage.EffectSense, {
          sense: sense ?? line.sense,
          acuity: this.#i18n.translate(ACUITY_MESSAGES[line.acuity]),
          hasRange: line.range === undefined ? 'no' : 'yes',
          range: line.range === undefined ? '' : this.#format.distance(line.range),
        });
      }

      case EffectChange.NotSummarised: {
        return this.#i18n.translate(EntryPreviewMessage.EffectNotSummarised, { element: line.element });
      }

      default: {
        return line satisfies never;
      }
    }
  }

  /** The words of a vital or roll line. */
  #vitalOrRoll(effect: PreviewEffect, line: VitalLine | RollLine): string {
    if (isVital(line)) {
      return this.#vital(line, effect);
    }

    const { key, params } = rollMessage(effect, line, { i18n: this.#i18n, format: this.#format });

    return this.#marked(line.status, key, params);
  }

  /** The words of a line for temporary Hit Points, recovery, size, a battle form or traits. */
  #vital(line: VitalLine, { added, removed, traits }: PreviewEffect): string {
    switch (line.change) {
      case EffectChange.TempHp: {
        return this.#marked(line.status, EntryPreviewMessage.EffectTempHp, {
          hasAmount: line.amount === undefined ? 'no' : 'yes',
          amount: line.amount === undefined ? '' : this.#format.number(line.amount),
        });
      }

      case EffectChange.Recovery: {
        return this.#recovery(line);
      }

      case EffectChange.Size: {
        return this.#size(line);
      }

      case EffectChange.BattleForm: {
        return this.#marked(line.status, EntryPreviewMessage.EffectBattleForm, {
          hasSize: line.size === undefined ? 'no' : 'yes',
          size: line.size === undefined ? '' : this.#i18n.translate(SIZE_MESSAGES[line.size]),
        });
      }

      case EffectChange.ActorTraits: {
        return this.#traits(line, added ?? line.added, removed ?? line.removed);
      }

      case EffectChange.Strike: {
        return strikeWords(this.#words(), line, traits);
      }

      case EffectChange.AdjustStrike: {
        return adjustStrikeWords(this.#words(), line, traits);
      }

      default: {
        return line satisfies never;
      }
    }
  }

  /** What the Strike wording needs of the view. */
  #words(): StrikeWordsContext {
    return {
      i18n: this.#i18n,
      format: this.#format,
      marked: (status, key, params) => this.#marked(status, key, params),
    };
  }

  /** "Fast healing 5 (switched off by fire)". */
  #recovery(line: RecoveryEffect): string {
    const key =
      line.type === FastHealingType.Regeneration
        ? EntryPreviewMessage.EffectRegeneration
        : EntryPreviewMessage.EffectFastHealing;

    return this.#marked(line.status, key, {
      hasAmount: line.amount === undefined ? 'no' : 'yes',
      amount: line.amount === undefined ? '' : this.#format.number(line.amount),
      hasDeactivators: line.deactivatedBy.length === 0 ? 'no' : 'yes',
      types: this.#format.list(
        line.deactivatedBy.map((type) => this.#i18n.translate(DAMAGE_TYPE_MESSAGES[type])),
        'disjunction',
      ),
    });
  }

  /** "Becomes Large", "Two sizes larger". */
  #size(line: SizeEffect): string {
    const named = SizeSchema.safeParse(line.to);

    if (named.success) {
      const size = this.#i18n.translate(SIZE_MESSAGES[named.data]);

      return this.#marked(line.status, EntryPreviewMessage.EffectSizeTo, { size });
    }

    const steps = SizeSteps.parse(line.to);

    return this.#marked(
      line.status,
      steps < 0 ? EntryPreviewMessage.EffectSizeSmaller : EntryPreviewMessage.EffectSizeLarger,
      {
        steps: String(Math.abs(steps)),
        hasMaximum: line.maximumSize === undefined ? 'no' : 'yes',
        maximum: line.maximumSize === undefined ? '' : this.#i18n.translate(SIZE_MESSAGES[line.maximumSize]),
      },
    );
  }

  /** "Gains traits: holy; loses traits: unholy". */
  #traits(line: ActorTraitsEffect, added: ReadonlyArray<string>, removed: ReadonlyArray<string>): string {
    const kind = traitsKind(added.length, removed.length);

    return this.#marked(line.status, EntryPreviewMessage.EffectActorTraits, {
      kind,
      added: this.#format.list(added, 'conjunction'),
      removed: this.#format.list(removed, 'conjunction'),
    });
  }

  /** "Weakness 5 fire", "Resistance 5 physical", "Immunity fire". */
  #defence(line: DamageAdjustmentEffect | ImmunityEffect, exceptionNames: ReadonlyArray<string> | undefined): string {
    if (line.change === EffectChange.Immunity) {
      const damageType = DamageTypeSchema.safeParse(line.immunity);

      const target = damageType.success
        ? this.#i18n.translate(DAMAGE_TYPE_MESSAGES[damageType.data])
        : String(line.immunity);

      return this.#marked(line.status, DefencesMessage.Immunity, { target });
    }

    const key = line.change === EffectChange.Weakness ? DefencesMessage.Weakness : DefencesMessage.Resistance;

    return this.#marked(line.status, key, {
      hasValue: line.value === undefined ? 'no' : 'yes',
      value: line.value === undefined ? '' : this.#format.number(line.value),
      target: this.#target(line.damage),
      hasExceptions: line.exceptions.length === 0 ? 'no' : 'yes',
      exceptions: this.#format.list(exceptionNames ?? line.exceptions, 'disjunction'),
    });
  }

  /** "Perception +1 status", then the entries whose adjustments changed its value. */
  #modifier(line: ModifierEffect, statistic: string, adjusters: ReadonlyArray<string> | undefined): string {
    const value = modifierValue(line, this.#i18n, this.#format);
    const words = this.#marked(line.status, EntryPreviewMessage.Effect, { statistic, value });

    return this.#adjusted(words, adjusters);
  }

  /** The line's words, then the entries whose adjustments changed its value; the words alone when none did. */
  #adjusted(words: string, adjusters: ReadonlyArray<string> | undefined): string {
    if (adjusters === undefined || adjusters.length === 0) {
      return words;
    }

    return this.#i18n.translate(EntryPreviewMessage.EffectAdjusted, {
      words,
      names: this.#format.list(adjusters, 'conjunction'),
    });
  }

  /** The line's words, then the status that keeps it from counting when it doesn't. */
  #marked(status: EffectStatus, key: string, params: Readonly<Record<string, string | number>>): string {
    const words: string = this.#i18n.translate(key, params);

    if (status.kind === EffectStatusKind.Applied) {
      return words;
    }

    const mark: string = this.#i18n.translate(EFFECT_STATUS_MESSAGES[status.kind]);

    return this.#i18n.translate(EntryPreviewMessage.EffectMarked, { words, status: mark });
  }

  /** A damage type's name, or a group's; `all` reads as "all damage". */
  #target(target: DamageAdjustmentSubject): string {
    const context = DamageContextSchema.safeParse(target);

    if (context.success) {
      return this.#i18n.translate(DAMAGE_CONTEXT_MESSAGES[context.data]);
    }

    const group = DamageGroupSchema.safeParse(target);

    if (group.success) {
      return this.#i18n.translate(DAMAGE_GROUP_MESSAGES[group.data]);
    }

    const damageType = DamageTypeSchema.safeParse(target);

    return damageType.success
      ? this.#i18n.translate(DAMAGE_TYPE_MESSAGES[damageType.data])
      : target.replaceAll('-', ' ');
  }
}
