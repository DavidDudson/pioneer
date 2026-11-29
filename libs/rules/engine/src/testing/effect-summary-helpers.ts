import { PredicateFacts } from '@pioneer/rules/predicate';
import { ContentId, contentId, ContentKind, entrySlug, PackId, Slug } from '@pioneer/rules/sdk';
import type { RuleElements } from '@pioneer/rules/sdk';
import { CORE_NAMESPACES, PLAYER_CORE_PROFICIENCY_BONUS } from '@pioneer/rules/sdk/testing';
import type { RuleJson } from '@pioneer/rules/sdk/testing';

import type { EffectLine, EffectMode } from '../effect-line';
import { summariseEffects } from '../effect-summary';
import type { EffectScope, SummarisedEntry } from '../effect-summary';
import type { RuleInPlay } from '../rule-in-play';
import { StatisticInputsJson } from '../statistic-inputs';
import { inPlay, statistic } from './index';

export const perception = statistic('perception', '10');

export const inputs = StatisticInputsJson.parse({
  level: 1,
  attributes: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
  ranks: {},
});

/** The id `inPlay` gives the entry named `name`. */
export function idOf(name: string): ContentId {
  const slug = entrySlug(ContentKind.Effect, Slug.parse(name));

  return ContentId.parse(contentId(PackId.parse('engine-test'), slug));
}

export function entryOf(name: string, elements: ReadonlyArray<RuleJson>): SummarisedEntry {
  const [first] = elements.map((element, rule) => inPlay(element, name, { rule }));

  return {
    id: idOf(name),
    // SAFETY: the test builds these elements as valid rule elements; they are typed more loosely here.
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the loose test JSON is valid by construction
    rules: elements as RuleElements,
    sources: first?.origin.sources ?? [],
  };
}

/** The rules of the entries named, each element placed in order. */
export function placed(...entries: ReadonlyArray<readonly [string, ReadonlyArray<RuleJson>]>): Array<RuleInPlay> {
  return entries.flatMap(([name, elements]) => elements.map((element, rule) => inPlay(element, name, { rule })));
}

export function scopeOf(rules: ReadonlyArray<RuleInPlay>): EffectScope {
  const facts = new PredicateFacts([], CORE_NAMESPACES);

  return {
    content: { definitions: [perception], proficiencyBonus: PLAYER_CORE_PROFICIENCY_BONUS },
    inputs,
    modifiers: { rules, facts },
  };
}

export function summary(
  [name, elements]: readonly [string, ReadonlyArray<RuleJson>],
  others: ReadonlyArray<readonly [string, ReadonlyArray<RuleJson>]>,
  mode: EffectMode,
): ReadonlyArray<EffectLine> {
  return summariseEffects(scopeOf(placed(...others)), entryOf(name, elements), mode);
}
