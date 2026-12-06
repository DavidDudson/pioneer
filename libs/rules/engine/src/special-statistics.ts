import { SpecialStatisticType } from '@pioneer/rules/elements';
import type { SpecialStatisticElement } from '@pioneer/rules/elements';
import { Truth } from '@pioneer/rules/predicate';
import { ContentText, Domain, RuleElementKey, Selector, StatisticDefinition, StatisticKind } from '@pioneer/rules/sdk';

import type { ModifierInputs, RuleInPlay } from './rule-in-play';
import { truthOf } from './rule-value';

type Special = RuleInPlay & { readonly element: SpecialStatisticElement };

const isSpecial = (rule: RuleInPlay): rule is Special => rule.element.key === RuleElementKey.SpecialStatistic;

const CLASS_DC = '@stat.class-dc';

/** The check a special statistic is rolled as: its selector, and the groups a modifier can target to reach it too. */
interface SpecialCheck {
  readonly selector: Selector;
  readonly domains: ReadonlyArray<Domain>;
}

/** A name for a statistic its element gives no label to: the slug in words. */
function nameOf({ element }: Special): ContentText {
  return ContentText.parse(element.display?.label ?? element.slug.replaceAll('-', ' '));
}

function checkOf({ element }: Special): SpecialCheck {
  const check = Domain.parse('check');

  return element.type === SpecialStatisticType.Check
    ? { selector: Selector.parse(`${element.slug}-check`), domains: [check] }
    : { selector: Selector.parse(`${element.slug}-attack-roll`), domains: [check, Domain.parse('attack-roll')] };
}

/** The check and the DC `rule` gives. The check is the class DC less 10, as a class DC is 10 plus the same bonus. */
function definitionsOf(rule: Special): ReadonlyArray<StatisticDefinition> {
  const { selector, domains } = checkOf(rule);
  const name = nameOf(rule);
  const slug = `statistic:special-${rule.element.slug}`;

  return [
    StatisticDefinition.parse({ slug, name, selector, domains, base: `${CLASS_DC} - 10`, kind: StatisticKind.Check }),
    StatisticDefinition.parse({
      slug: `${slug}-dc`,
      name: ContentText.parse(`${name} DC`),
      selector: Selector.parse(`${rule.element.slug}-dc`),
      domains: [],
      base: CLASS_DC,
      kind: StatisticKind.Dc,
    }),
  ];
}

/**
 * The statistics `SpecialStatistic` elements in play give the character, to be derived with the rest: a check and a
 * DC for each, from the statistic it extends, so a modifier or note on `<slug>-attack-roll` or `<slug>-dc` reaches
 * something. An element whose predicate fails or depends on the situation gives none, and one slug is given once.
 */
export function specialStatistics({ rules, facts }: ModifierInputs): ReadonlyArray<StatisticDefinition> {
  const given = rules.filter(
    (rule): rule is Special => isSpecial(rule) && truthOf(rule.element.predicate, facts) === Truth.True,
  );

  const firstOfEach = new Map(given.toReversed().map((rule) => [String(rule.element.slug), rule]));

  return firstOfEach
    .values()
    .toArray()
    .flatMap((rule) => definitionsOf(rule));
}
