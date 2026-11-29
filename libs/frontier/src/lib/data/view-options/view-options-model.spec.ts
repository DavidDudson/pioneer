import { assert, constantFrom, property, uniqueArray } from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { KnownColumn } from '../table/table-parts';
import { allShown, moved, positions, toggled, toggleGroups } from './view-options-model';
import type { ToggleText } from './view-options-model';

function known(id: string, extra: Partial<KnownColumn> = {}): KnownColumn {
  return { id, label: id, translated: false, hideable: true, defaultHidden: false, group: undefined, ...extra };
}

const COLUMNS: ReadonlyArray<KnownColumn> = [
  known('name', { hideable: false }),
  known('level'),
  known('source'),
  known('book', { defaultHidden: true }),
];

const IDS = COLUMNS.map((column) => column.id);

function text(query: string): ToggleText {
  return { label: (column) => column.label, heading: (key) => key, fallback: 'Other', query };
}

const SHOWN = uniqueArray(constantFrom(...IDS), { minLength: 1 });
const ANY_SHOWN = uniqueArray(constantFrom(...IDS));
const ANY_ID = constantFrom(...IDS);
const STEP = constantFrom(-1, 1);

describe(toggleGroups, () => {
  it('lists one unheaded group when no column names a group', () => {
    const groups = toggleGroups(COLUMNS, ['name', 'level', 'source'], text(''));
    expect(groups).toHaveLength(1);
    expect(groups[0]?.heading).toBeUndefined();
    expect(groups[0]?.columns.map((column) => column.id)).toStrictEqual(IDS);
  });

  it('groups columns under the heading their group names, in schema order', () => {
    const grouped = [
      known('name', { group: 'Core' }),
      known('hp', { group: 'Creature' }),
      known('level', { group: 'Core' }),
    ];

    const groups = toggleGroups(grouped, ['name'], text(''));
    expect(groups.map((group) => [group.heading, group.columns.map((column) => column.id)])).toStrictEqual([
      ['Core', ['name', 'level']],
      ['Creature', ['hp']],
    ]);
  });

  it('puts ungrouped columns under the fallback heading beside grouped ones', () => {
    const groups = toggleGroups([known('name'), known('hp', { group: 'Creature' })], ['name'], text(''));
    expect(groups.map((group) => group.heading)).toStrictEqual(['Other', 'Creature']);
  });

  it('locks a column that cannot be hidden and the last one shown', () => {
    const [group] = toggleGroups(COLUMNS, ['name', 'level'], text(''));
    expect(group?.columns.map((column) => [column.id, column.locked])).toStrictEqual([
      ['name', true],
      ['level', false],
      ['source', false],
      ['book', false],
    ]);

    const [lone] = toggleGroups(COLUMNS, ['level'], text(''));
    expect(lone?.columns.find((column) => column.id === 'level')?.locked).toBe(true);
  });

  it('keeps the columns whose label holds the query, whatever its case', () => {
    const [group] = toggleGroups(COLUMNS, ['name'], text(' SOUR '));
    expect(group?.columns.map((column) => column.id)).toStrictEqual(['source']);
    expect(toggleGroups(COLUMNS, ['name'], text('zzz'))).toStrictEqual([]);
  });
});

describe(positions, () => {
  it('lists the shown columns in order with the moves each has', () => {
    expect(positions(COLUMNS, ['source', 'name', 'level'], (column) => column.label)).toStrictEqual([
      { id: 'source', label: 'source', canMoveUp: false, canMoveDown: true },
      { id: 'name', label: 'name', canMoveUp: true, canMoveDown: true },
      { id: 'level', label: 'level', canMoveUp: true, canMoveDown: false },
    ]);
  });
});

describe(moved, () => {
  it('moves a column one place', () => {
    expect(moved(['a', 'b', 'c'], 'b', -1)).toStrictEqual(['b', 'a', 'c']);
    expect(moved(['a', 'b', 'c'], 'b', 1)).toStrictEqual(['a', 'c', 'b']);
  });

  it('leaves the list as it is at either end or for an id it lacks', () => {
    expect(moved(['a', 'b'], 'a', -1)).toStrictEqual(['a', 'b']);
    expect(moved(['a', 'b'], 'b', 1)).toStrictEqual(['a', 'b']);
    expect(moved(['a', 'b'], 'z', 1)).toStrictEqual(['a', 'b']);
  });

  it('keeps the same columns whatever the move', () => {
    assert(
      property(SHOWN, ANY_ID, STEP, (visible, id, step) => {
        const next = moved(visible, id, step);
        expect(next.toSorted()).toStrictEqual(visible.toSorted());
      }),
    );
  });
});

describe(toggled, () => {
  it('shows a column before the first shown column after it in the schema', () => {
    expect(toggled(COLUMNS, ['name', 'source'], { id: 'level', shown: true })).toStrictEqual([
      'name',
      'level',
      'source',
    ]);
  });

  it('shows a column last when no shown column follows it', () => {
    expect(toggled(COLUMNS, ['name', 'level'], { id: 'book', shown: true })).toStrictEqual(['name', 'level', 'book']);
  });

  it('hides a column, keeping the order of the rest', () => {
    expect(toggled(COLUMNS, ['source', 'name', 'level'], { id: 'level', shown: false })).toStrictEqual([
      'source',
      'name',
    ]);
  });

  it('does not hide a column that cannot be hidden, or the last one shown', () => {
    expect(toggled(COLUMNS, ['name', 'level'], { id: 'name', shown: false })).toStrictEqual(['name', 'level']);
    expect(toggled(COLUMNS, ['level'], { id: 'level', shown: false })).toStrictEqual(['level']);
  });
});

describe(allShown, () => {
  it('adds the hidden columns and keeps the order of the shown ones', () => {
    expect(allShown(COLUMNS, ['source', 'name'])).toStrictEqual(['level', 'source', 'name', 'book']);
  });

  it('is every column, once, whatever was shown', () => {
    assert(
      property(ANY_SHOWN, (visible) => {
        const shown = allShown(COLUMNS, visible);
        expect(shown.toSorted()).toStrictEqual(IDS.toSorted());
      }),
    );
  });
});
