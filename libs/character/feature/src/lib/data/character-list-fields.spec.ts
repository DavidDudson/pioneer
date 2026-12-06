import { FilterKind, FilterOperator } from '@pioneer/frontier';
import type { FilterCondition } from '@pioneer/frontier';
import type { FacetPage } from '@pioneer/shared/kernel';
import { describe, expect, it } from 'vitest';

import {
  characterFilterCodec,
  characterFilterFields,
  firstPages,
  isNarrowed,
  loadingFields,
  morePages,
  wireCharacterFilters,
} from './character-list-fields';
import type { FieldInputs } from './character-list-fields';

const FIGHTER = '0b1a9c5e-5f0e-4f8e-9a52-1f3d8f6e4a10';
const CLERIC = '7c2d1e77-52ab-4a2d-8f0a-0c5b6a4d9e21';

const CLASS_PAGE: FacetPage = {
  items: [{ value: FIGHTER, count: 2 }],
  total: 3,
  page: 1,
  pageSize: 1,
};

function inputs(overrides: Partial<FieldInputs> = {}): FieldInputs {
  return {
    counted: new Map([['class', CLASS_PAGE]]),
    conditions: [],
    names: { class: new Map([[FIGHTER, 'Fighter']]), ancestry: new Map() },
    label: (key) => key,
    loading: new Set(),
    ...overrides,
  };
}

const optionsOf = (id: string, given: FieldInputs): ReadonlyArray<string> =>
  (characterFilterFields(given).find((field) => field.id === id)?.options ?? []).map(({ label }) => label);

describe('the filter bar fields', () => {
  it('offers the level as a range and the class and ancestry as sets', () => {
    expect(characterFilterFields(inputs()).map(({ id, kind }) => [id, kind])).toStrictEqual([
      ['level', FilterKind.Range],
      ['class', FilterKind.Set],
      ['ancestry', FilterKind.Set],
    ]);
  });

  it('names the counted values and counts them', () => {
    const [, classes] = characterFilterFields(inputs());
    expect(classes?.options).toStrictEqual([{ value: FIGHTER, label: 'Fighter', count: 2 }]);
  });

  it('asks for more values while the server has more than it gave', () => {
    const [, classes, ancestries] = characterFilterFields(inputs());
    expect(classes?.hasMore).toBe(true);
    expect(ancestries?.hasMore).toBe(false);
  });

  it('keeps a value a chip names that the server counted none of, with no count', () => {
    const conditions: ReadonlyArray<FilterCondition> = [
      { field: 'class', operator: FilterOperator.IsNot, values: [CLERIC] },
    ];

    const [, classes] = characterFilterFields(inputs({ conditions }));
    expect(classes?.options).toStrictEqual([
      { value: FIGHTER, label: 'Fighter', count: 2 },
      { value: CLERIC, label: CLERIC },
    ]);
  });

  it('marks the fields whose next values are on their way', () => {
    const [, classes, ancestries] = characterFilterFields(inputs({ loading: new Set(['class']) }));
    expect(classes?.loadingMore).toBe(true);
    expect(ancestries?.loadingMore).toBe(false);
    expect(optionsOf('class', inputs())).toStrictEqual(['Fighter']);
  });
});

describe('the chips and the name as the server reads them', () => {
  it('renames each chip field to a property', () => {
    const chips: ReadonlyArray<FilterCondition> = [
      { field: 'level', operator: FilterOperator.Between, values: ['2', ''] },
      { field: 'class', operator: FilterOperator.IsAnyOf, values: [FIGHTER, CLERIC] },
    ];

    expect(wireCharacterFilters(chips, '')).toStrictEqual([
      { property: 'level', operator: 'between', values: ['2', ''] },
      { property: 'class', operator: 'isAnyOf', values: [FIGHTER, CLERIC] },
    ]);
  });

  it('adds the name search as a contains condition, trimmed', () => {
    expect(wireCharacterFilters([], '  kyr ')).toStrictEqual([
      { property: 'name', operator: 'contains', values: ['kyr'] },
    ]);
  });

  it('keeps the chips and the name together', () => {
    const chips: ReadonlyArray<FilterCondition> = [{ field: 'level', operator: FilterOperator.Is, values: ['3'] }];

    expect(wireCharacterFilters(chips, 'kyr').map(({ property }) => property)).toStrictEqual(['level', 'name']);
  });

  it('adds nothing for empty words', () => {
    expect(wireCharacterFilters([], '   ')).toStrictEqual([]);
  });

  it('is narrowed by a chip or by words, and by nothing else', () => {
    expect(isNarrowed([], '')).toBe(false);
    expect(isNarrowed([], 'kyr')).toBe(true);
    expect(isNarrowed([{ field: 'level', operator: FilterOperator.Is, values: ['3'] }], '')).toBe(true);
  });
});

describe('the filter text in the address', () => {
  it('round-trips the chips by field id', () => {
    const codec = characterFilterCodec();

    const chips: ReadonlyArray<FilterCondition> = [
      { field: 'level', operator: FilterOperator.Between, values: ['3', '9'] },
      { field: 'class', operator: FilterOperator.IsNot, values: [FIGHTER] },
    ];

    expect(codec.decode(codec.encode(chips))).toStrictEqual(chips);
  });

  it('round-trips a level range with an open end', () => {
    const codec = characterFilterCodec();

    const chips: ReadonlyArray<FilterCondition> = [
      { field: 'level', operator: FilterOperator.Between, values: ['2', ''] },
    ];

    expect(codec.decode(codec.encode(chips))).toStrictEqual(chips);
  });

  it('drops a field the list does not have', () => {
    expect(characterFilterCodec().decode('traits:fire')).toStrictEqual([]);
  });
});

describe('the pages of values asked for', () => {
  it('asks for the next page of one field and leaves the others', () => {
    const pages = morePages(morePages(new Map([['ancestry', 2]]), 'class'), 'class');
    expect(pages.get('class')).toBe(3);
    expect(pages.get('ancestry')).toBe(2);
  });

  it('has the fields that asked past their first page loading, only while the server counts', () => {
    const pages = new Map([
      ['class', 2],
      ['ancestry', 1],
    ]);

    expect([...loadingFields(pages, true)]).toStrictEqual(['class']);
    expect([...loadingFields(pages, false)]).toStrictEqual([]);
  });

  it('starts every field over at its first page', () => {
    expect([...firstPages(new Map([['class', 3]]))]).toStrictEqual([['class', 1]]);
  });
});
