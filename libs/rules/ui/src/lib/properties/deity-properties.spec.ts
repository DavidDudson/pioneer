import { FRONTIER_PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PropertyContext, PropertyDescriptor, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { describe, expect, it } from 'vitest';

import { deityRow } from '../testing/deity-picker-fixtures';
import type { DeityFacts } from './deity-facts';
import { DEITY_PICKER_COLUMNS, DEITY_PROPERTIES, DeityPropertyId } from './deity-properties';
import { RULES_PROPERTY_KINDS } from './rules-property-kinds';

const CONTEXT: PropertyContext = {
  compareText: (left, right) => left.localeCompare(right),
  formatNumber: String,
  formatList: (items) => items.join(', '),
  formatDate: (value) => value.toString(),
  translate: (key) => key,
};

const KINDS = new Map([...FRONTIER_PROPERTY_KINDS, ...RULES_PROPERTY_KINDS].map((kind) => [kind.id, kind]));
const OPTIONS: TableFromPropertiesOptions = { kinds: KINDS, context: CONTEXT };

function deity(overrides: Partial<DeityFacts>): DeityFacts {
  return deityRow({ id: 'deity:sarenrae', name: 'Sarenrae', ...overrides });
}

function property(id: string): PropertyDescriptor<DeityFacts> {
  const found = DEITY_PROPERTIES.find((candidate) => candidate.id === id);

  if (found === undefined) {
    throw new Error(`No deity property "${id}".`);
  }

  return found;
}

describe('the deity properties', () => {
  it('list the eight picker columns once each, in the order the picker shows them', () => {
    expect(DEITY_PICKER_COLUMNS).toStrictEqual([
      'name',
      'sanctification',
      'font',
      'domains',
      'favoredWeapon',
      'skill',
      'edictsAnathema',
      'source',
    ]);
  });

  it('build a column for each, headed by its label', () => {
    const columns = tableFromProperties(DEITY_PROPERTIES, DEITY_PICKER_COLUMNS, OPTIONS).build();

    expect(columns.map((column) => column.header)).toStrictEqual(DEITY_PROPERTIES.map(({ label }) => label));
  });

  it('sort only by name', () => {
    expect(DEITY_PROPERTIES.filter(({ sortable }) => sortable !== false).map(({ id }) => id)).toStrictEqual([
      DeityPropertyId.Name,
    ]);
  });

  it('show no sanctification for a deity that sanctifies no one', () => {
    const { value } = property(DeityPropertyId.Sanctification);

    expect(value(deity({ sanctification: undefined }))).toStrictEqual([]);
    expect(value(deity({ sanctification: { modal: 'can', what: ['holy'] } }))).toStrictEqual([
      'rules.deity.sanctification.canHoly',
    ]);
  });

  it('name each font and domain by its message', () => {
    expect(property(DeityPropertyId.Font).value(deity({ fonts: ['heal'] }))).toStrictEqual(['rules.deity.font.heal']);
    expect(property(DeityPropertyId.Domains).value(deity({ domains: ['healing'] }))).toStrictEqual([
      'rules.deity.domain.healing',
    ]);
  });

  it('show favoured weapons and divine skills as chips', () => {
    expect(property(DeityPropertyId.FavoredWeapon).value(deity({ favoredWeapons: ['Scimitar'] }))).toStrictEqual([
      { label: 'Scimitar' },
    ]);
    expect(property(DeityPropertyId.Skill).value(deity({ skills: ['Medicine'] }))).toStrictEqual([
      { label: 'Medicine' },
    ]);
  });
});
