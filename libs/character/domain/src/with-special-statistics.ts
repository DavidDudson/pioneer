import { specialStatistics } from '@pioneer/rules/engine';
import type { StatisticContent } from '@pioneer/rules/engine';

import type { EquippedRules } from './equipped';
import { contentRolledAs } from './initiative-roll';
import type { RollAs } from './initiative-roll';

/**
 * `content` as it is derived for a roll made `as` something (initiative), with the statistics the `SpecialStatistic`
 * elements in `rules` give the character.
 */
export function rolledWithSpecial(
  content: StatisticContent,
  as: RollAs | undefined,
  rules: EquippedRules,
): StatisticContent {
  const rolled = contentRolledAs(content, as);
  const special = specialStatistics(rules);

  return special.length === 0 ? rolled : { ...rolled, definitions: [...rolled.definitions, ...special] };
}
