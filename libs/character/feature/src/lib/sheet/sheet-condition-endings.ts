import type { Character } from '@pioneer/character/domain';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import type { ConditionEnding, ContentId, Selector } from '@pioneer/rules/sdk';
import { checkAgainst, conditionEndings } from '@pioneer/rules/ui';
import type { HeldCondition, PreviewEnding, PreviewEndingSource, PreviewEndingStatistic } from '@pioneer/rules/ui';

import { sheetEntry } from './sheet-entry-previews';
import { namedStatistics } from './sheet-statistics';

export type { HeldCondition } from '@pioneer/rules/ui';

/** `id` as an entry the sheet can name; undefined while the registry lacks it. */
function sourceOf(registry: ContentRegistry, id: ContentId): PreviewEndingSource | undefined {
  const entry = sheetEntry(registry, id);

  return entry === undefined ? undefined : { id, name: entry.name };
}

/** The totals of the statistics the endings' checks are rolled against, by selector, for a character that has them. */
function rollsFor(
  registry: ContentRegistry,
  character: Character,
  endings: ReadonlyArray<ConditionEnding>,
): ReadonlyMap<Selector, PreviewEndingStatistic> {
  const selectors = endings.flatMap((ending) => checkAgainst(ending));
  const named = selectors.length === 0 ? [] : [...namedStatistics(registry, character, selectors)];

  return new Map(
    named.flatMap(([selector, { name, result }]): Array<[Selector, PreviewEndingStatistic]> =>
      result.ok ? [[selector, { name, modifier: result.total }]] : [],
    ),
  );
}

/**
 * How a condition the character holds ends or eases, for the preview: each ending's rule text, its check's DC at the
 * value held, and the action that does it. An entry the registry lacks is left out, as nothing can be said of it.
 */
export function heldConditionEndings(
  registry: ContentRegistry,
  character: Character,
  condition: HeldCondition,
): ReadonlyArray<PreviewEnding> {
  const rolls = rollsFor(registry, character, condition.endings);

  return endingsFor(registry, { ...condition, rolls });
}

/** The endings of a condition for a character that rolls the statistics of `rolls`. */
export function endingsFor(registry: ContentRegistry, condition: HeldCondition): ReadonlyArray<PreviewEnding> {
  return conditionEndings((id) => sourceOf(registry, id), condition);
}
