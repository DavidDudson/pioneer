import { RuleElementKey, SpecialStatisticBase } from '@pioneer/rules/sdk';

/**
 * Foundry's `SpecialStatistic` in Pioneer's spelling: `extends` names the class a statistic is taken from
 * (`kineticist`), and Pioneer's one class DC stands for any of them. `class-spell` and the other statistics it
 * can extend are left as they are, so the element fails and is kept for the backlog, as an element with
 * `itemCasting` or with no `extends` does.
 */

const NOT_A_CLASS: ReadonlySet<string> = new Set(['class-spell']);

/** Whether `name` is a class slug (a bare slug, not another statistic's selector). */
function isClassSlug(name: string): boolean {
  return /^[a-z][a-z\-]*$/v.test(name) && !NOT_A_CLASS.has(name);
}

/** `raw`, a `SpecialStatistic`, extending the class DC when it extends a class; anything else as it is. */
export function withSpecialStatistic(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null || !('key' in raw) || raw.key !== RuleElementKey.SpecialStatistic) {
    return raw;
  }

  return 'extends' in raw && typeof raw.extends === 'string' && isClassSlug(raw.extends)
    ? { ...raw, extends: SpecialStatisticBase.ClassDc }
    : raw;
}
