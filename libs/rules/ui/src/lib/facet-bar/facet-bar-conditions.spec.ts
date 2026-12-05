import { FilterOperator } from '@pioneer/frontier';
import {
  CommonFacet,
  ContentKind,
  FacetId,
  facetsFor,
  FacetValue,
  RangeBound,
  SelectionKind,
} from '@pioneer/rules/sdk';
import type { FilterState } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { conditionsToState, stateToConditions } from './facet-bar-conditions';
import { facetLink } from './facet-bar-fields';

const FACETS = facetsFor([ContentKind.Weapon, ContentKind.Armor]);

const STATE: FilterState = new Map([
  [CommonFacet.Level, { kind: SelectionKind.Range, min: undefined, max: RangeBound.parse(3) }],
  [
    CommonFacet.Rarity,
    { kind: SelectionKind.Values, include: [FacetValue.parse('common')], exclude: [FacetValue.parse('unique')] },
  ],
]);

describe('writing a state as chips', () => {
  it('writes picked values as one chip and each exclusion as its own', () => {
    expect(stateToConditions(STATE, FACETS)).toStrictEqual([
      { field: 'level', operator: FilterOperator.Between, values: ['', '3'] },
      { field: 'rarity', operator: FilterOperator.Is, values: ['common'] },
      { field: 'rarity', operator: FilterOperator.IsNot, values: ['unique'] },
    ]);
  });

  it('shows a scaled range in the unit it is shown in', () => {
    const state: FilterState = new Map([
      [FacetId.parse('bulk'), { kind: SelectionKind.Range, min: RangeBound.parse(1), max: undefined }],
    ]);

    expect(stateToConditions(state, FACETS)).toStrictEqual([
      { field: 'bulk', operator: FilterOperator.Between, values: ['0.1', ''] },
    ]);
  });
});

describe('reading chips as a state', () => {
  it('reads the chips back as the state they came from', () => {
    expect(conditionsToState(stateToConditions(STATE, FACETS), FACETS)).toStrictEqual(STATE);
  });

  it('drops chips of unknown fields and values that do not read', () => {
    const state = conditionsToState(
      [
        { field: 'nope', operator: FilterOperator.Is, values: ['x'] },
        { field: 'rarity', operator: FilterOperator.Is, values: ['Bad Value'] },
        { field: 'level', operator: FilterOperator.Between, values: ['x', ''] },
      ],
      FACETS,
    );

    expect(state.size).toBe(0);
  });

  it('lets an exclusion win over an inclusion of the same value', () => {
    const state = conditionsToState(
      [
        { field: 'rarity', operator: FilterOperator.IsAnyOf, values: ['rare', 'common'] },
        { field: 'rarity', operator: FilterOperator.IsNot, values: ['rare'] },
      ],
      FACETS,
    );

    expect(state.get(CommonFacet.Rarity)).toStrictEqual({
      kind: SelectionKind.Values,
      include: ['common'],
      exclude: ['rare'],
    });
  });
});

describe('the link text', () => {
  it('writes a state as link text and reads it back', () => {
    const link = facetLink(FACETS);

    expect(link.toText(STATE)).toBe('level:..3~rarity:common~rarity:!unique');
    expect(link.fromText(link.toText(STATE))).toStrictEqual(STATE);
  });

  it('opens an old or edited link on whatever still reads', () => {
    expect(facetLink(FACETS).fromText('all').size).toBe(0);
    expect(facetLink(FACETS).fromText('nope:x~rarity:rare').size).toBe(1);
  });
});
