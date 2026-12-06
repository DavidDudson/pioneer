import { signal } from '@angular/core';
import type { Character } from '@pioneer/character/domain';
import { CharacterBuilder } from '@pioneer/character/domain/testing';
import { FilterKind, FilterOperator } from '@pioneer/frontier';
import type { AsyncQuery, FilterCondition, FilterField, LoadMoreQuery } from '@pioneer/frontier';
import { TableDensity, tableSchema } from '@pioneer/frontier/data';

import type { CharacterListShown } from '../character-list';

const KYRA_LEVEL = 3;
const VALEROS_LEVEL = 5;
const SEONI_LEVEL = 1;

/** The player's three characters. */
const CHARACTER_ROWS: ReadonlyArray<Character> = [
  new CharacterBuilder().named('Kyra').atLevel(KYRA_LEVEL).build(),
  new CharacterBuilder().named('Valeros').atLevel(VALEROS_LEVEL).build(),
  new CharacterBuilder().named('Seoni').atLevel(SEONI_LEVEL).build(),
];

/** The table's columns: a name and a level, which the server can order by. */
export const CHARACTER_COLUMNS = tableSchema<Character>()
  .addText({ id: 'name', header: 'Name', value: (character) => character.name })
  .addText({ id: 'level', header: 'Level', value: (character) => String(character.level) })
  .build();

/** The table's density, as the page keeps it. */
export const COMFORTABLE = TableDensity.Comfortable;

/** The filter bar's fields: a level range and the class and ancestry the server counted. */
export const CHARACTER_FIELDS: ReadonlyArray<FilterField> = [
  { id: 'level', label: 'Level', kind: FilterKind.Range },
  {
    id: 'class',
    label: 'Class',
    kind: FilterKind.Set,
    options: [
      { value: 'fighter', label: 'Fighter', count: 2 },
      { value: 'cleric', label: 'Cleric', count: 1 },
    ],
  },
  {
    id: 'ancestry',
    label: 'Ancestry',
    kind: FilterKind.Set,
    options: [
      { value: 'human', label: 'Human', count: 1 },
      { value: 'dwarf', label: 'Dwarf', count: 1 },
      { value: 'elf', label: 'Elf', count: 1 },
    ],
  },
];

/** A level range and one class: what a filtered list holds as chips. */
export const FILTERS: ReadonlyArray<FilterCondition> = [
  { field: 'level', operator: FilterOperator.Between, values: ['2', '5'] },
  { field: 'class', operator: FilterOperator.Is, values: ['fighter'] },
];

/** Every character, nothing filtered. */
export const ALL_CHARACTERS: CharacterListShown = {
  rows: CHARACTER_ROWS,
  total: CHARACTER_ROWS.length,
  filtered: false,
};

/** The characters a filter keeps. */
export const FILTERED_CHARACTERS: CharacterListShown = { rows: CHARACTER_ROWS.slice(0, 2), total: 2, filtered: true };

/** A player with no characters. */
export const NO_CHARACTERS: CharacterListShown = { rows: [], total: 0, filtered: false };

/** A filter nothing passes. */
export const NO_MATCHES: CharacterListShown = { rows: [], total: 0, filtered: true };

/** A query that has loaded `data`. */
export function loaded<TData>(data: TData): AsyncQuery<TData> {
  return { data: signal(data), error: signal(undefined), isPending: () => false, isError: () => false };
}

/** A query still waiting for its first page. */
export function pending<TData>(): AsyncQuery<TData> {
  return { data: signal(undefined), error: signal(undefined), isPending: () => true, isError: () => false };
}

/** The next pages of a list: `more` says whether there are any, and fetching one settles at once. */
export function pagesOf(more: boolean): LoadMoreQuery {
  return {
    hasNextPage: signal(more),
    isFetchingNextPage: signal(false),
    fetchNextPage: async () => ({ isError: false, error: undefined }),
  };
}
