import { rollSetup } from '@pioneer/character/domain';
import type { Character, RollRequest, RollSetup } from '@pioneer/character/domain';
import { DiceExpressionText, Sign } from '@pioneer/rules/dice';
import type { RollContext } from '@pioneer/rules/engine';
import type { CheckNode, ContentRegistry } from '@pioneer/rules/sdk';

import { sheetSources } from './sheet-sources';

/** `1d20+7`, `1d20-1`, or a bare `1d20` for a +0 check: the statistic's total added to one d20. */
export function checkText(total: number): DiceExpressionText {
  const sign = total < 0 ? Sign.Minus : Sign.Plus;

  return DiceExpressionText.parse(total === 0 ? '1d20' : `1d20${sign}${Math.abs(total)}`);
}

/** What a check in text is made against: the roll options it states, such as `inflicts:frightened`. */
export function checkContext(check: CheckNode | undefined): RollContext | undefined {
  return check?.options === undefined ? undefined : { traits: [], options: check.options };
}

/**
 * What rolling a statistic offers this character (`rollSetup`): the situations the roll may claim and the toggles it
 * may flip, and the statistic as they stand. Undefined when the statistic has no value.
 */
export function sheetRollSetup(
  registry: ContentRegistry,
  character: Character,
  request: RollRequest,
): RollSetup | undefined {
  const sources = sheetSources(registry, character);

  return rollSetup(character.document, sources, request);
}
