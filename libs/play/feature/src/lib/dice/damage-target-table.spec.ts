import { FRONTIER_PROPERTY_KINDS } from '@pioneer/frontier/data';
import type { TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { DamageGroup, DamageType } from '@pioneer/rules/sdk';
import { RULES_PROPERTY_KINDS, shownRows } from '@pioneer/rules/ui';
import { describe, expect, it } from 'vitest';

import { categoryOf, categoryOfGroup, damageTargetOrder, TargetCategory, typesOf } from './damage-target-table';
import type { DamageTargetRow } from './damage-target-table';

const TABLE_OPTIONS: TableFromPropertiesOptions = {
  kinds: new Map([...FRONTIER_PROPERTY_KINDS, ...RULES_PROPERTY_KINDS].map((kind) => [kind.id, kind])),
  context: {
    compareText: (left, right) => left.localeCompare(right),
    formatNumber: String,
    formatList: (items) => items.join(', '),
    formatDate: String,
    translate: (key) => key,
  },
};

const ORDER = damageTargetOrder(TABLE_OPTIONS);

const rows: ReadonlyArray<DamageTargetRow> = [
  {
    value: DamageGroup.Physical,
    label: 'Physical',
    category: TargetCategory.Group,
    categoryLabel: 'Group',
    includes: ['Slashing', 'Piercing'],
  },
  { value: DamageType.Fire, label: 'Fire', category: TargetCategory.Energy, categoryLabel: 'Energy', includes: [] },
  {
    value: DamageType.Slashing,
    label: 'Slashing',
    category: TargetCategory.Physical,
    categoryLabel: 'Physical',
    includes: [],
  },
];

const labels = (shown: ReadonlyArray<DamageTargetRow>): ReadonlyArray<string> => shown.map((row) => row.label);

const shownTargets = (
  query: string,
  sort: { column: string; descending: boolean } | undefined,
): ReadonlyArray<DamageTargetRow> => shownRows(rows, { query, sort }, ORDER);

describe('damage target categories', () => {
  it('puts a type in the group that lists it, and a group in the group category', () => {
    expect(categoryOf(DamageType.Slashing)).toBe(TargetCategory.Physical);
    expect(categoryOf(DamageType.Fire)).toBe(TargetCategory.Energy);
    expect(categoryOfGroup(DamageGroup.Energy)).toBe(TargetCategory.Group);
  });

  it('lists no types for all, which covers every type', () => {
    expect(typesOf(DamageGroup.All)).toStrictEqual([]);
    expect(typesOf(DamageGroup.Physical)).not.toStrictEqual([]);
  });
});

describe('the damage target order', () => {
  it('keeps the given order when no sort is asked for', () => {
    expect(labels(shownTargets('', undefined))).toStrictEqual(['Physical', 'Fire', 'Slashing']);
  });

  it('matches the name, ignoring case and surrounding space', () => {
    expect(labels(shownTargets(' FIRE ', undefined))).toStrictEqual(['Fire']);
  });

  it('is empty when nothing matches', () => {
    expect(shownTargets('sonic', undefined)).toStrictEqual([]);
  });

  it('orders by category with the name settling ties, or by how many types a group covers', () => {
    expect(labels(shownTargets('', { column: 'category', descending: false }))).toStrictEqual([
      'Fire',
      'Physical',
      'Slashing',
    ]);
    expect(labels(shownTargets('', { column: 'includes', descending: true }))[0]).toBe('Physical');
  });
});
