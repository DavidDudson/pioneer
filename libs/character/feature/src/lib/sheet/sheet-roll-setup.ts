import { rollSetup } from '@pioneer/character/domain';
import type { Character, RollRequest, RollSetup } from '@pioneer/character/domain';
import type { ContentRegistry } from '@pioneer/rules/elements';
import type { RollContext } from '@pioneer/rules/engine';
import type { CheckNode } from '@pioneer/rules/sdk';

import { sheetSources } from './sheet-sources';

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
