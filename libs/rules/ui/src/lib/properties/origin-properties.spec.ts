import { FRONTIER_PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PropertyContext, PropertyDescriptor, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { describe, expect, it } from 'vitest';

import { ancestryRow, backgroundRow, heritageRow } from '../testing/origin-picker-fixtures';
import {
  ANCESTRY_PICKER_COLUMNS,
  ANCESTRY_PROPERTIES,
  BACKGROUND_PICKER_COLUMNS,
  BACKGROUND_PROPERTIES,
  HERITAGE_PICKER_COLUMNS,
  HERITAGE_PROPERTIES,
  OriginPropertyId,
} from './origin-properties';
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

describe('the ancestry properties', () => {
  it('list the columns of the ancestry picker once each, in order', () => {
    expect(ANCESTRY_PICKER_COLUMNS).toStrictEqual([
      'name',
      'hitPoints',
      'size',
      'speed',
      'boosts',
      'flaws',
      'languages',
      'traits',
      'source',
    ]);
  });

  it('build a column for each, headed by its label', () => {
    const columns = tableFromProperties(ANCESTRY_PROPERTIES, ANCESTRY_PICKER_COLUMNS, OPTIONS).build();

    expect(columns.map((column) => column.header)).toStrictEqual(ANCESTRY_PROPERTIES.map(({ label }) => label));
  });

  it('sort by name, hit points and speed', () => {
    expect(ANCESTRY_PROPERTIES.filter(({ sortable }) => sortable !== false).map(({ id }) => id)).toStrictEqual([
      'name',
      'hitPoints',
      'speed',
    ]);
  });

  it('give hit points and speed as an amount in their unit, ordered by the number', () => {
    const elf = ancestryRow({ id: 'ancestry:elf', name: 'Elf' });

    expect(property(ANCESTRY_PROPERTIES, OriginPropertyId.HitPoints).value(elf)).toStrictEqual({
      key: 'rules.originPicker.hitPointsValue',
      value: 6,
    });
    expect(property(ANCESTRY_PROPERTIES, OriginPropertyId.Speed).value(elf)).toStrictEqual({
      key: 'rules.originPicker.speedValue',
      value: 30,
    });
  });

  it('name the size and each flaw by its message', () => {
    const elf = ancestryRow({ id: 'ancestry:elf', name: 'Elf' });

    expect(property(ANCESTRY_PROPERTIES, OriginPropertyId.Size).value(elf)).toStrictEqual(['rules.build.size.medium']);
    expect(property(ANCESTRY_PROPERTIES, OriginPropertyId.Flaws).value(elf)).toStrictEqual(['rules.attributes.con']);
  });
});

describe('the heritage properties', () => {
  it('list the columns of the heritage picker once each, in order', () => {
    expect(HERITAGE_PICKER_COLUMNS).toStrictEqual(['name', 'ancestry', 'summary', 'grants', 'source']);
    expect(() => tableFromProperties(HERITAGE_PROPERTIES, HERITAGE_PICKER_COLUMNS, OPTIONS).build()).not.toThrow();
  });

  it('name the ancestry, or Versatile for a heritage any ancestry can take', () => {
    const { value } = property(HERITAGE_PROPERTIES, OriginPropertyId.Ancestry);

    expect(value(heritageRow({ id: 'heritage:a', name: 'A', ancestry: 'Elf' }))).toStrictEqual([
      { key: 'rules.messageLine.words', params: { text: 'Elf' } },
    ]);
    expect(value(heritageRow({ id: 'heritage:b', name: 'B', ancestry: undefined }))).toStrictEqual([
      { key: 'rules.originPicker.versatile' },
    ]);
  });
});

describe('the background properties', () => {
  it('list the columns of the background picker once each, in order', () => {
    expect(BACKGROUND_PICKER_COLUMNS).toStrictEqual(['name', 'boosts', 'skill', 'lore', 'feat', 'notes', 'source']);
    expect(() => tableFromProperties(BACKGROUND_PROPERTIES, BACKGROUND_PICKER_COLUMNS, OPTIONS).build()).not.toThrow();
  });

  it('show a note as a chip, and none when there is none', () => {
    const { value } = property(BACKGROUND_PROPERTIES, OriginPropertyId.Notes);

    expect(value(backgroundRow({ id: 'background:a', name: 'A', note: 'Trains Arcana again' }))).toStrictEqual([
      { label: 'Trains Arcana again' },
    ]);
    expect(value(backgroundRow({ id: 'background:b', name: 'B', note: undefined }))).toStrictEqual([]);
  });
});
