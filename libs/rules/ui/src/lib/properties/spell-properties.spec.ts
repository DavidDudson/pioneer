import { findPropertyKind, FRONTIER_PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PropertyContext, PropertyDescriptor, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { AreaValue, CastActions, DefenseValue, RangeBand, TargetValue } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { ActionKind } from '../picker-cells/picker-cell-messages';
import { spellRow } from '../testing/spell-picker-fixtures';
import { RULES_PROPERTY_KINDS } from './rules-property-kinds';
import type { SpellFacts } from './spell-facts';
import { SPELL_PICKER_COLUMNS, SPELL_PROPERTIES, SpellPropertyId } from './spell-properties';

const CONTEXT: PropertyContext = {
  compareText: (left, right) => left.localeCompare(right),
  formatNumber: String,
  formatList: (items) => items.join(', '),
  formatDate: (value) => value.toString(),
  translate: (key) => key,
};

const KINDS = new Map([...FRONTIER_PROPERTY_KINDS, ...RULES_PROPERTY_KINDS].map((kind) => [kind.id, kind]));
const OPTIONS: TableFromPropertiesOptions = { kinds: KINDS, context: CONTEXT };

function spell(overrides: Partial<SpellFacts>): SpellFacts {
  return spellRow({ id: 'spell:fireball', name: 'Fireball', ...overrides });
}

function property(id: string): PropertyDescriptor<SpellFacts> {
  const found = SPELL_PROPERTIES.find((candidate) => candidate.id === id);

  if (found === undefined) {
    throw new Error(`No spell property "${id}".`);
  }

  return found;
}

describe('the spell properties', () => {
  it('list the ten picker columns once each, in the order the picker shows them', () => {
    expect(SPELL_PICKER_COLUMNS).toStrictEqual([
      'name',
      'rank',
      'traditions',
      'cast',
      'range',
      'areaTargets',
      'duration',
      'save',
      'traits',
      'source',
    ]);
  });

  it('build a column for each, headed by its label', () => {
    const columns = tableFromProperties(SPELL_PROPERTIES, SPELL_PICKER_COLUMNS, OPTIONS).build();

    expect(columns.map((column) => column.header)).toStrictEqual(SPELL_PROPERTIES.map(({ label }) => label));
  });

  it('sort a cantrip before rank 1 and a higher rank after', () => {
    const { kind, value } = property(SpellPropertyId.Rank);
    const { compare } = findPropertyKind(KINDS, kind);
    const cantrip = value(spell({ cantrip: true, rank: 1 }));
    const first = value(spell({ rank: 1 }));
    const second = value(spell({ rank: 2 }));
    const third = value(spell({ rank: 3 }));

    expect(Math.sign(compare(cantrip, first, CONTEXT))).toBe(-1);
    expect(Math.sign(compare(third, second, CONTEXT))).toBe(1);
  });

  it('read how a spell is cast as the cost it has', () => {
    const { value } = property(SpellPropertyId.Cast);

    expect(value(spell({ cast: [CastActions.Two] }))).toBe(CastActions.Two);
    expect(value(spell({ cast: [CastActions.One, CastActions.Two] }))).toBe(ActionKind.Variable);
    expect(value(spell({ cast: [CastActions.Time] }))).toBe(ActionKind.Time);
    expect(value(spell({ cast: [] }))).toBe(ActionKind.Passive);
  });

  it('name the area when a spell has one and its targets when it does not', () => {
    const { value } = property(SpellPropertyId.AreaTargets);

    expect(value(spell({ area: AreaValue.Burst }))).toStrictEqual(['rules.facet.area.burst']);
    expect(value(spell({ area: AreaValue.None, targets: [TargetValue.Single, TargetValue.None] }))).toStrictEqual([
      'rules.facet.targets.single',
    ]);
  });

  it('name a facet value by the facet own message', () => {
    expect(property(SpellPropertyId.Range).value(spell({ range: [RangeBand.Touch] }))).toStrictEqual([
      'rules.facet.range.touch',
    ]);
  });

  it('show nothing for a spell rolled against nothing', () => {
    const { value } = property(SpellPropertyId.Save);

    expect(value(spell({ defense: [DefenseValue.None] }))).toStrictEqual([]);
    expect(value(spell({ defense: [DefenseValue.Reflex] }))).toStrictEqual(['rules.facet.defense.reflex']);
  });
});
