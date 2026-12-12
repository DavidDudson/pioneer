import { describe, expect, test } from 'bun:test';

import { PredicateFacts } from '@pioneer/rules/predicate';
import { RollOption } from '@pioneer/rules/sdk';
import { CORE_NAMESPACES } from '@pioneer/rules/sdk/testing';
import type { RuleJson } from '@pioneer/rules/sdk/testing';

import { specialStatistics } from './special-statistics';
import { inPlay } from './testing';

const facts = new PredicateFacts([RollOption.parse('self:effect:rage')], CORE_NAMESPACES);

function given(placed: ReadonlyArray<RuleJson>): ReadonlyArray<string> {
  const rules = placed.map((element, rule) => inPlay(element, 'impulses', { rule }));

  return specialStatistics({ rules, facts }).map(({ selector }) => selector);
}

describe('specialStatistics', () => {
  test('an attack roll is the class DC less 10, and its DC is the class DC', () => {
    const [check, dc] = specialStatistics({
      rules: [
        inPlay({ key: 'SpecialStatistic', slug: 'impulse', type: 'attack-roll', extends: 'class-dc' }, 'impulses'),
      ],
      facts,
    });

    expect(check).toMatchObject({ selector: 'impulse-attack-roll', base: '@stat.class-dc - 10', kind: 'check' });
    expect(check?.domains.map(String)).toEqual(['check', 'attack-roll']);
    expect(dc).toMatchObject({ selector: 'impulse-dc', base: '@stat.class-dc', kind: 'dc' });
  });

  test('a check is rolled as `<slug>-check`, named by its label', () => {
    const [check, dc] = specialStatistics({
      rules: [
        inPlay(
          { key: 'SpecialStatistic', slug: 'grip', type: 'check', extends: 'class-dc', display: { label: 'Grip' } },
          'grip',
        ),
      ],
      facts,
    });

    expect(check).toMatchObject({ selector: 'grip-check', name: 'Grip', domains: ['check'] });
    expect(String(dc?.name)).toBe('Grip DC');
  });

  test('an element whose predicate fails gives nothing, and a slug is given once', () => {
    const element = { key: 'SpecialStatistic', slug: 'impulse', extends: 'class-dc' };

    expect(given([{ ...element, predicate: { nodes: ['self:effect:calm'], roots: [0] } }])).toEqual([]);
    expect(given([element, element])).toEqual(['impulse-attack-roll', 'impulse-dc']);
  });
});
