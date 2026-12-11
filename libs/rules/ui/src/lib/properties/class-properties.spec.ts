import { FRONTIER_PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PropertyContext, PropertyDescriptor, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { describe, expect, it } from 'vitest';

import { classRow, keyAttributeRow, subclassRow } from '../testing/class-picker-fixtures';
import {
  CLASS_PICKER_COLUMNS,
  CLASS_PROPERTIES,
  ClassPropertyId,
  KEY_ATTRIBUTE_PICKER_COLUMNS,
  KEY_ATTRIBUTE_PROPERTIES,
  SUBCLASS_PICKER_COLUMNS,
  SUBCLASS_PROPERTIES,
} from './class-properties';
import { RULES_PROPERTY_KINDS } from './rules-property-kinds';

const CONTEXT: PropertyContext = {
  compareText: (left, right) => left.localeCompare(right),
  formatNumber: String,
  formatList: (items) => items.join(', '),
  formatDate: (value) => value.toString(),
  translate: (key, params) => (params === undefined ? key : `${key} ${JSON.stringify(params)}`),
};

const KINDS = new Map([...FRONTIER_PROPERTY_KINDS, ...RULES_PROPERTY_KINDS].map((kind) => [kind.id, kind]));
const OPTIONS: TableFromPropertiesOptions = { kinds: KINDS, context: CONTEXT };

function property<TRow>(properties: ReadonlyArray<PropertyDescriptor<TRow>>, id: string): PropertyDescriptor<TRow> {
  const found = properties.find((candidate) => candidate.id === id);

  if (found === undefined) {
    throw new Error(`No property "${id}".`);
  }

  return found;
}

describe('the class properties', () => {
  it('list the columns of the class picker once each, in order', () => {
    expect(CLASS_PICKER_COLUMNS).toStrictEqual([
      'name',
      'keyAttribute',
      'hitPoints',
      'skills',
      'tradition',
      'proficiencies',
      'notes',
      'source',
    ]);
  });

  it('build a column for each, headed by its label', () => {
    const columns = tableFromProperties(CLASS_PROPERTIES, CLASS_PICKER_COLUMNS, OPTIONS).build();

    expect(columns.map((column) => column.header)).toStrictEqual(CLASS_PROPERTIES.map(({ label }) => label));
  });

  it('sort by name and hit points', () => {
    expect(CLASS_PROPERTIES.filter(({ sortable }) => sortable !== false).map(({ id }) => id)).toStrictEqual([
      'name',
      'hitPoints',
    ]);
  });

  it('list the trained skills, then how many the player picks', () => {
    const wizard = classRow({ id: 'class:wizard', name: 'Wizard' });

    expect(property(CLASS_PROPERTIES, ClassPropertyId.Skills).value(wizard)).toStrictEqual([
      { key: 'rules.messageLine.words', params: { text: 'Arcana' } },
      { key: 'rules.classPicker.additionalSkills', params: { count: 2 } },
    ]);
  });

  it('give the key attribute as one boost', () => {
    expect(
      property(CLASS_PROPERTIES, ClassPropertyId.KeyAttribute).value(classRow({ id: 'class:w', name: 'W' })),
    ).toStrictEqual([['int']]);
  });
});

describe('the subclass properties', () => {
  it('list the columns of the subclass picker once each, in order', () => {
    expect(SUBCLASS_PICKER_COLUMNS).toStrictEqual(['name', 'summary', 'notes', 'source']);
    expect(() => tableFromProperties(SUBCLASS_PROPERTIES, SUBCLASS_PICKER_COLUMNS, OPTIONS).build()).not.toThrow();
  });

  it('show no note chip when there is no note', () => {
    expect(
      property(SUBCLASS_PROPERTIES, ClassPropertyId.Notes).value(subclassRow({ id: 'subclass:a', name: 'A' })),
    ).toStrictEqual([]);
  });
});

describe('the key attribute properties', () => {
  it('list the columns of the key attribute picker once each, in order', () => {
    expect(KEY_ATTRIBUTE_PICKER_COLUMNS).toStrictEqual(['name', 'modifier', 'score']);
    expect(() =>
      tableFromProperties(KEY_ATTRIBUTE_PROPERTIES, KEY_ATTRIBUTE_PICKER_COLUMNS, OPTIONS).build(),
    ).not.toThrow();
  });

  it('read the modifier and the score from the row, sorting by the modifier only', () => {
    const row = keyAttributeRow('int', 'Intelligence', 3);

    expect(property(KEY_ATTRIBUTE_PROPERTIES, ClassPropertyId.Modifier).value(row)).toBe(3);
    expect(property(KEY_ATTRIBUTE_PROPERTIES, ClassPropertyId.Score).value(row)).toBe(16);
    expect(KEY_ATTRIBUTE_PROPERTIES.filter(({ sortable }) => sortable !== false).map(({ id }) => id)).toStrictEqual([
      'name',
      'modifier',
    ]);
  });
});
