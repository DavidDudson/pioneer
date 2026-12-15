import { characterPositioning } from '@pioneer/character/domain';
import type { Character } from '@pioneer/character/domain';
import type { PositioningLine } from '@pioneer/rules/engine';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';

import { sheetSources } from './sheet-sources';

/**
 * What the character's companions change about position and reactions right now: the flanking override, reaction block
 * and latch of a Support Benefit in play. A Support Benefit is in play only while its companion is supporting, so the
 * lines come and go with it.
 */
export function sheetPositioning(registry: ContentRegistry, character: Character): ReadonlyArray<PositioningLine> {
  return characterPositioning(character.document, sheetSources(registry, character));
}
