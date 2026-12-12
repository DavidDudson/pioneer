import { describe, expect, test } from 'bun:test';

import { RuleElement } from './rule-element';

const valid: Array<object> = [
  { key: 'SpecialStatistic', slug: 'impulse', extends: 'class-dc' },
  { key: 'SpecialStatistic', slug: 'impulse', type: 'attack-roll', extends: 'class-dc', display: { label: 'Impulse' } },
  {
    key: 'SpecialStatistic',
    slug: 'grip',
    type: 'check',
    extends: 'class-dc',
    predicate: { nodes: ['feat:grip'], roots: [0] },
  },
];

const invalid: Array<object> = [
  { key: 'SpecialStatistic', slug: 'impulse' },
  { key: 'SpecialStatistic', extends: 'class-dc' },
  { key: 'SpecialStatistic', slug: 'impulse', type: 'simple', extends: 'class-dc' },
  { key: 'SpecialStatistic', slug: 'impulse', extends: 'class-spell' },
  { key: 'SpecialStatistic', slug: 'impulse', extends: 'class-dc', itemCasting: { tradition: 'primal' } },
];

describe('SpecialStatistic', () => {
  test.each(valid)('parses %j', (element) => {
    expect(RuleElement.safeParse(element).success).toBe(true);
  });

  test.each(invalid)('rejects %j', (element) => {
    expect(RuleElement.safeParse(element).success).toBe(false);
  });
});
