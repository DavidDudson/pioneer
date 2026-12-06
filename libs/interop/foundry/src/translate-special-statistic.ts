import { SpecialStatisticBase } from '@pioneer/rules/elements';
import { RuleElementKey } from '@pioneer/rules/sdk';

/**
 * Foundry's `SpecialStatistic` in Pioneer's spelling: `extends` names the class a statistic is taken from
 * (`kineticist`), and Pioneer's one class DC stands for any of them. `class-spell` and the other statistics it
 * can extend are left as they are, so the element fails and is kept for the backlog, as an element with
 * `itemCasting` or with no `extends` does.
 */

const CLASSES: ReadonlySet<string> = new Set([
  'alchemist',
  'animist',
  'barbarian',
  'bard',
  'champion',
  'cleric',
  'commander',
  'druid',
  'exemplar',
  'fighter',
  'gunslinger',
  'inventor',
  'investigator',
  'kineticist',
  'magus',
  'monk',
  'oracle',
  'psychic',
  'ranger',
  'rogue',
  'sorcerer',
  'summoner',
  'swashbuckler',
  'thaumaturge',
  'witch',
  'wizard',
]);

/** Whether `name` is a class slug, not another statistic's selector (`athletics`, `class-spell`). */
function isClassSlug(name: string): boolean {
  return CLASSES.has(name);
}

/** Foundry's default type is `simple`, which derives nothing; only a rolled type is taken. */
function isRolled(type: unknown): boolean {
  return type === 'attack-roll' || type === 'check';
}

/** `raw`, a `SpecialStatistic`, extending the class DC when it extends a class; anything else as it is. */
export function withSpecialStatistic(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null || !('key' in raw) || raw.key !== RuleElementKey.SpecialStatistic) {
    return raw;
  }

  return 'type' in raw &&
    isRolled(raw.type) &&
    'extends' in raw &&
    typeof raw.extends === 'string' &&
    isClassSlug(raw.extends)
    ? { ...raw, extends: SpecialStatisticBase.ClassDc }
    : raw;
}
