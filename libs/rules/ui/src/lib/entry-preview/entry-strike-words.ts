import type { TranslocoService } from '@jsverse/transloco';
import type { LocaleFormat } from '@pioneer/frontier';
import type { AdjustStrikeEffect, EffectStatus, StrikeEffect } from '@pioneer/rules/engine';
import { NumericAlterationMode, RuleNumber, StrikeProperty, TraitAlterationMode } from '@pioneer/rules/rule-elements';
import { Feet } from '@pioneer/rules/sdk';

import { DAMAGE_TYPE_MESSAGES } from '../rich-text/rich-text-messages';
import { EntryPreviewMessage } from './entry-preview-messages';

/** What the wording of a Strike line needs of the view that shows it. */
export interface StrikeWordsContext {
  readonly i18n: TranslocoService;
  readonly format: LocaleFormat;
  /** The words of a message, then the status that keeps the line from counting when it doesn't. */
  readonly marked: (status: EffectStatus, key: string, params: Readonly<Record<string, string>>) => string;
}

/** The wording of an adjustment that adds or removes a trait, a material or a property rune, by the ICU select it names. */
const LIST_ACTIONS = {
  [StrikeProperty.Traits]: { add: 'traitAdd', remove: 'traitRemove' },
  [StrikeProperty.Materials]: { add: 'materialAdd', remove: 'materialRemove' },
  [StrikeProperty.PropertyRunes]: { add: 'runeAdd', remove: 'runeRemove' },
} as const;

/** "Gains a jaws Strike: 1d8 piercing (finesse), range increment 30 ft". */
export function strikeWords(
  { i18n, format, marked }: StrikeWordsContext,
  line: StrikeEffect,
  traitNames: ReadonlyArray<string> | undefined,
): string {
  const { damage, range } = line;
  const names = traitNames ?? line.traits;
  const type = i18n.translate(DAMAGE_TYPE_MESSAGES[damage.damageType]);

  return marked(line.status, EntryPreviewMessage.EffectStrike, {
    name: line.slug.replaceAll('-', ' '),
    damage: `${damage.dice}${damage.die ?? ''} ${type}`,
    hasTraits: names.length === 0 ? 'no' : 'yes',
    traits: format.list(names),
    hasRange: range === undefined ? 'no' : 'yes',
    range: range === undefined ? '' : format.distance(range),
  });
}

/** A reach or range increment's change: a multiplier as a number, any other as a distance. */
function amountWords(
  { format }: StrikeWordsContext,
  mode: AdjustStrikeEffect['mode'],
  value: AdjustStrikeEffect['value'],
): string {
  const amount = RuleNumber.safeParse(value);

  if (!amount.success) {
    return '';
  }

  const feet = Feet.safeParse(amount.data);

  return mode === NumericAlterationMode.Multiply || !feet.success
    ? format.number(amount.data)
    : format.distance(feet.data);
}

/** "Your Strikes gain the holy trait", "Your Strikes' reach increased by 5 ft". */
export function adjustStrikeWords(
  context: StrikeWordsContext,
  line: AdjustStrikeEffect,
  traitNames: ReadonlyArray<string> | undefined,
): string {
  const { property, mode, value, reach } = line;

  if (property === StrikeProperty.Reach || property === StrikeProperty.RangeIncrement) {
    return context.marked(line.status, EntryPreviewMessage.EffectAdjustStrikeNumber, {
      reach,
      property,
      mode,
      value: amountWords(context, mode, value),
    });
  }

  const named = property === StrikeProperty.Traits ? traitNames?.at(0) : undefined;
  const action = LIST_ACTIONS[property][mode === TraitAlterationMode.Remove ? 'remove' : 'add'];

  return context.marked(line.status, EntryPreviewMessage.EffectAdjustStrikeList, {
    reach,
    action,
    value: named ?? String(value ?? '').replaceAll('-', ' '),
  });
}
