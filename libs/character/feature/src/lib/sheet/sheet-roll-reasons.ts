import type { RollAs, RollFeat, RollSetup } from '@pioneer/character/domain';
import type { RuleId } from '@pioneer/rules/engine';
import type { Selector, Slug, Trait } from '@pioneer/rules/sdk';
import { conditionalLineText } from '@pioneer/rules/ui';
import type { ConditionWords } from '@pioneer/rules/ui';

/** A check being set up: what it is, and the situations the roll has claimed so far. */
export interface CheckSetup extends RollSetup {
  readonly name: string;
  readonly selector: Selector;
  readonly chosen: ReadonlySet<RuleId>;
  readonly as?: RollAs | undefined;
  /** The traits the roll is made against. */
  readonly against: ReadonlySet<Trait>;
  /** The cast feats applied to the cast. */
  readonly applied: ReadonlySet<Slug>;
  /** The kind of finisher the Strike is made as. */
  readonly finisher?: Slug | undefined;
}

/**
 * The toggles `setup` is rolled with, worded: what it is made against, the feats applied, the situations claimed, then
 * the `RollOption` toggles that are on.
 */
export function rollReasons(
  { conditional, toggles, chosen, against, applied, finisher, castFeats, finishers }: CheckSetup,
  words: ConditionWords,
  againstText: (trait: Trait) => string,
): ReadonlyArray<string> {
  const nameOf = ({ slug, id }: RollFeat): string => words.names.entries.get(id) ?? slug;

  return [
    ...[...against].map((trait) => againstText(trait)),
    ...castFeats.filter(({ slug }) => applied.has(slug)).map((feat) => nameOf(feat)),
    ...finishers.filter(({ slug }) => slug === finisher).map((feat) => nameOf(feat)),
    ...conditional.filter(({ modifier }) => chosen.has(modifier.id)).map((line) => conditionalLineText(line, words)),
    ...toggles.filter(({ on }) => on).map(({ origin }) => words.names.entries.get(origin.entry) ?? origin.entry),
  ];
}
