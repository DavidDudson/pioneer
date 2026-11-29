import { FilterKind, FilterOperator } from '@pioneer/frontier';
import type { FilterCondition, FilterField } from '@pioneer/frontier';
import { ContentKind, FacetId, facetsFor } from '@pioneer/rules/sdk';
import type { FacetDefinition } from '@pioneer/rules/sdk';
import type { FacetCount } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import { filterFields } from './browse-fields';
import type { FieldInputs } from './browse-fields';

const FEAT_FACETS = facetsFor([ContentKind.Feat]);

const LABELS: FieldInputs['labels'] = {
  facet: (key: string): string => key,
  value: (_facet: FacetDefinition, value: string): string => value,
};

function facet(id: string): FacetDefinition {
  const found = FEAT_FACETS.find((each) => each.id === FacetId.parse(id));

  if (found === undefined) {
    throw new Error(`No facet ${id}`);
  }

  return found;
}

/** The traits field, built from the values counted and the chips. */
function traits(counted: ReadonlyArray<FacetCount>, total: number, chips: ReadonlyArray<FilterCondition>): FilterField {
  const [field] = filterFields([facet('traits')], {
    counted: new Map([['traits', { items: counted, total }]]),
    conditions: chips,
    labels: LABELS,
    loading: new Set(['traits']),
  });

  if (field === undefined) {
    throw new Error('No field');
  }

  return field;
}

const FIRE: FacetCount = { value: 'fire', count: 3 };

describe('the filter bar fields', () => {
  it('offer the values the server counted, with their counts, as a set field', () => {
    const field = traits([FIRE], 1, []);
    expect(field.kind).toBe(FilterKind.Set);
    expect(field.options).toStrictEqual([{ value: 'fire', label: 'fire', count: 3 }]);
  });

  it('keep a value a chip names though the server did not count it, with no count', () => {
    const field = traits([FIRE], 1, [{ field: 'traits', operator: FilterOperator.IsNot, values: ['evil'] }]);
    expect(field.options).toStrictEqual([
      { value: 'fire', label: 'fire', count: 3 },
      { value: 'evil', label: 'evil' },
    ]);
  });

  it('do not list a counted value twice when a chip names it', () => {
    const field = traits([FIRE], 1, [{ field: 'traits', operator: FilterOperator.Is, values: ['fire'] }]);
    expect(field.options).toHaveLength(1);
  });

  it('have more while the server has more values than it gave', () => {
    expect(traits([FIRE], 5, []).hasMore).toBe(true);
    expect(traits([FIRE], 1, []).hasMore).toBe(false);
  });

  it('say when the next values are loading', () => {
    expect(traits([FIRE], 5, []).loadingMore).toBe(true);
  });

  it('leave a range field without options', () => {
    const [field] = filterFields([facet('level')], {
      counted: new Map(),
      conditions: [],
      labels: LABELS,
      loading: new Set(),
    });

    expect(field?.kind).toBe(FilterKind.Range);
    expect(field?.options).toBeUndefined();
  });
});
