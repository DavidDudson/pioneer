import { findPropertyKind, FRONTIER_PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PropertyContext, PropertyDescriptor, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { FacetId, FacetMessage, FacetType, FEAT_CATEGORY_FACET, FeatCategory, RangeScale } from '@pioneer/rules/sdk';
import type { FacetDefinition } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { FEAT_PROPERTIES, FeatPropertyId } from './feat-properties';
import { fromFacet } from './from-facet';
import { RULES_PROPERTY_KINDS, RulesPropertyKindId } from './rules-property-kinds';

const CONTEXT: PropertyContext = {
  compareText: (left, right) => left.localeCompare(right),
  formatNumber: String,
  formatList: (items) => items.join(', '),
  formatDate: (value) => value.toString(),
  translate: (key) => key,
};

const KINDS = new Map([...FRONTIER_PROPERTY_KINDS, ...RULES_PROPERTY_KINDS].map((kind) => [kind.id, kind]));
const OPTIONS: TableFromPropertiesOptions = { kinds: KINDS, context: CONTEXT };

interface Thing {
  readonly category: FeatCategory;
  readonly tenths: number | undefined;
  readonly magical: boolean;
}

const THING: Thing = { category: FeatCategory.Class, tenths: 10, magical: true };

const BULK_FACET: FacetDefinition = {
  id: FacetId.parse('bulk'),
  type: FacetType.Range,
  label: FacetMessage.Level,
  path: ['bulk'],
  scale: RangeScale.parse(10),
};

const MAGICAL_FACET: FacetDefinition = {
  id: FacetId.parse('magical'),
  type: FacetType.Flag,
  label: FacetMessage.Traits,
  path: ['magical'],
};

const TRAITS_FACET: FacetDefinition = {
  id: FacetId.parse('traits'),
  type: FacetType.Set,
  label: FacetMessage.Traits,
  path: ['traits'],
};

function ordered(property: PropertyDescriptor<Thing>, left: Thing, right: Thing): number {
  const kind = findPropertyKind(KINDS, property.kind);

  return Math.sign(kind.compare(property.value(left), property.value(right), CONTEXT));
}

describe(fromFacet, () => {
  it('takes the header from the facet and the id from the list', () => {
    const renamed = fromFacet<Thing, string>(FEAT_CATEGORY_FACET, (thing) => [thing.category], {
      id: 'type',
      width: 'sm',
    });

    expect([renamed.id, renamed.label, renamed.width]).toStrictEqual(['type', FEAT_CATEGORY_FACET.label, 'sm']);
  });

  it('reads a closed set as the label keys of its values', () => {
    const property = fromFacet<Thing, string>(FEAT_CATEGORY_FACET, (thing) => [thing.category], { id: 'property' });

    expect(property.kind).toBe(RulesPropertyKindId.FacetLabels);
    expect(property.value(THING)).toStrictEqual(['rules.facet.featCategory.class']);
  });

  it('reads a missing value as unknown', () => {
    const property = fromFacet<Thing, string>(FEAT_CATEGORY_FACET, () => [undefined], { id: 'property' });

    expect(property.value(THING)).toStrictEqual(['rules.facet.unknown']);
  });

  it('sorts and reads label keys by the words they translate to', () => {
    const property = fromFacet<Thing, string>(FEAT_CATEGORY_FACET, (thing) => [thing.category], { id: 'property' });
    const kind = findPropertyKind(KINDS, property.kind);
    const ancestry = ['rules.facet.featCategory.ancestry'];
    const klass = ['rules.facet.featCategory.class'];

    expect(Math.sign(kind.compare(ancestry, klass, CONTEXT))).toBe(-1);
    expect(Math.sign(kind.compare(klass, ancestry, CONTEXT))).toBe(1);
    expect(kind.text([...ancestry, ...klass], CONTEXT)).toBe(`${ancestry[0]}, ${klass[0]}`);
  });

  it('reads a flag as yes or no', () => {
    const property = fromFacet<Thing, string>(MAGICAL_FACET, (thing) => [thing.magical], { id: 'property' });

    expect(property.value(THING)).toStrictEqual(['rules.facet.yes']);
    expect(property.value({ ...THING, magical: false })).toStrictEqual(['rules.facet.no']);
  });

  it('reads a range in the unit shown, and an entry without one as undefined', () => {
    const property = fromFacet<Thing, string>(BULK_FACET, (thing) => [thing.tenths], { id: 'property' });

    expect(property.kind).toBe(RulesPropertyKindId.FacetNumber);
    expect(property.value(THING)).toBe(1);
    expect(property.value({ ...THING, tenths: 20 })).toBe(2);
    expect(property.value({ ...THING, tenths: undefined })).toBeUndefined();
    expect(ordered(property, { ...THING, tenths: undefined }, THING)).toBe(-1);
  });

  it('asks for a kind and value when the facet holds no labels', () => {
    expect(() => fromFacet<Thing, string>(TRAITS_FACET, () => [], { id: 'traits' })).toThrow('has no labels');

    const open = fromFacet<Thing, string>(TRAITS_FACET, () => [], {
      id: 'traits',
      custom: { kind: 'text', value: (thing) => thing.category },
    });

    expect(open.value(THING)).toBe(FeatCategory.Class);
  });

  it('sits in a list beside a property with no facet', () => {
    const notes: PropertyDescriptor<Thing> = { id: 'notes', label: 'notes.header', kind: 'text', value: () => 'n' };

    const properties = [
      fromFacet<Thing, string>(FEAT_CATEGORY_FACET, (thing) => [thing.category], { id: 'category' }),
      notes,
    ];

    const columns = tableFromProperties(properties, ['category', 'notes'], OPTIONS).build();

    expect(columns.map((column) => column.id)).toStrictEqual(['category', 'notes']);
  });

  it('gives the feat category the facet labels the filter bar shows', () => {
    const category = FEAT_PROPERTIES.find(({ id }) => id === FeatPropertyId.Category);

    expect(category?.kind).toBe(RulesPropertyKindId.FacetLabels);
  });
});
