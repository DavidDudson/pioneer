import { FRONTIER_PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PropertyContext, PropertyDescriptor, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { Proficiency, Rarity } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { attributeRow, languageRow, skillRow, SLOT_FACTS, slotRow } from '../testing/slot-picker-fixtures';
import { RULES_PROPERTY_KINDS } from './rules-property-kinds';
import {
  ATTRIBUTE_PICKER_COLUMNS,
  ATTRIBUTE_PROPERTIES,
  LANGUAGE_PICKER_COLUMNS,
  LANGUAGE_PROPERTIES,
  SKILL_PICKER_COLUMNS,
  SKILL_PROPERTIES,
  SLOT_PICKER_COLUMNS,
  SLOT_PROPERTIES,
  SlotPropertyId,
} from './slot-properties';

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

/** How the kind compares each value with the one after it: all negative when they ascend. */
function comparisons(kindId: string, values: ReadonlyArray<unknown>): ReadonlyArray<number> {
  const kind = KINDS.get(kindId);

  if (kind === undefined) {
    throw new Error(`No kind "${kindId}".`);
  }

  return values.slice(1).map((value, index) => kind.compare(values[index], value, CONTEXT));
}

function sortable<TRow>(properties: ReadonlyArray<PropertyDescriptor<TRow>>): ReadonlyArray<string> {
  return properties.flatMap(({ id, sortable: isSortable }) => (isSortable === false ? [] : [id]));
}

describe('the slot properties', () => {
  it('list the columns of the slot picker once each, in order', () => {
    expect(SLOT_PICKER_COLUMNS).toStrictEqual(['name', 'level', 'traits', 'summary', 'source']);
    expect(() => tableFromProperties(SLOT_PROPERTIES, SLOT_PICKER_COLUMNS, OPTIONS).build()).not.toThrow();
  });

  it('sort by name and level', () => {
    expect(sortable(SLOT_PROPERTIES)).toStrictEqual(['name', 'level']);
  });

  it('read the level, traits and summary from the entry behind the option, and none when no entry stands behind it', () => {
    const behind = slotRow({ id: 'a', name: 'A', facts: SLOT_FACTS });
    const alone = slotRow({ id: 'b', name: 'B' });

    expect(property(SLOT_PROPERTIES, SlotPropertyId.Level).value(behind)).toBe(3);
    expect(property(SLOT_PROPERTIES, SlotPropertyId.Level).value(alone)).toBeUndefined();
    expect(property(SLOT_PROPERTIES, SlotPropertyId.Traits).value(alone)).toStrictEqual([]);
    expect(property(SLOT_PROPERTIES, SlotPropertyId.Summary).value(alone)).toStrictEqual([]);
  });
});

describe('the skill properties', () => {
  it('list the columns of the skill picker once each, in order', () => {
    expect(SKILL_PICKER_COLUMNS).toStrictEqual(['name', 'attribute', 'rank', 'modifier', 'armorPenalty']);
    expect(() => tableFromProperties(SKILL_PROPERTIES, SKILL_PICKER_COLUMNS, OPTIONS).build()).not.toThrow();
  });

  it('sort by name, rank, modifier and armor penalty', () => {
    expect(sortable(SKILL_PROPERTIES)).toStrictEqual(['name', 'rank', 'modifier', 'armorPenalty']);
  });

  it('name the attribute and the rank by their messages, and the attribute of a Lore by none', () => {
    const arcana = skillRow({ id: 'skill:arcana', name: 'Arcana' });

    expect(property(SKILL_PROPERTIES, SlotPropertyId.Attribute).value(arcana)).toStrictEqual(['rules.attributes.int']);
    expect(property(SKILL_PROPERTIES, SlotPropertyId.Rank).value(arcana)).toStrictEqual({
      key: 'rules.proficiency.trained',
      order: 1,
    });
    expect(
      property(SKILL_PROPERTIES, SlotPropertyId.Attribute).value({ ...arcana, attribute: undefined }),
    ).toStrictEqual([]);
  });

  it('read a modifier and a penalty that are not there as nothing', () => {
    const row = skillRow({ id: 'skill:x', name: 'X', modifier: undefined, armorPenalty: undefined });

    expect(property(SKILL_PROPERTIES, SlotPropertyId.Modifier).value(row)).toBeUndefined();
    expect(property(SKILL_PROPERTIES, SlotPropertyId.ArmorPenalty).value(row)).toBeUndefined();
  });
});

describe('the attribute properties', () => {
  it('list the columns of the attribute picker once each, in order', () => {
    expect(ATTRIBUTE_PICKER_COLUMNS).toStrictEqual(['name', 'modifier', 'boosted']);
    expect(() => tableFromProperties(ATTRIBUTE_PROPERTIES, ATTRIBUTE_PICKER_COLUMNS, OPTIONS).build()).not.toThrow();
  });

  it('read the modifier now and once boosted', () => {
    const strength = attributeRow({ id: 'str', name: 'Strength' });

    expect(property(ATTRIBUTE_PROPERTIES, SlotPropertyId.Modifier).value(strength)).toBe(2);
    expect(property(ATTRIBUTE_PROPERTIES, SlotPropertyId.Boosted).value(strength)).toBe(3);
  });
});

describe('the language properties', () => {
  it('list the columns of the language picker once each, in order', () => {
    expect(LANGUAGE_PICKER_COLUMNS).toStrictEqual(['name', 'rarity', 'script', 'known', 'source']);
    expect(() => tableFromProperties(LANGUAGE_PROPERTIES, LANGUAGE_PICKER_COLUMNS, OPTIONS).build()).not.toThrow();
  });

  it('sort by name, rarity and script', () => {
    expect(sortable(LANGUAGE_PROPERTIES)).toStrictEqual(['name', 'rarity', 'script']);
  });

  it('say whether the character knows it', () => {
    const { value } = property(LANGUAGE_PROPERTIES, SlotPropertyId.Known);

    expect(value(languageRow({ id: 'a', name: 'A', known: true }))).toStrictEqual([
      { key: 'rules.slotPicker.knownYes' },
    ]);
    expect(value(languageRow({ id: 'b', name: 'B', known: false }))).toStrictEqual([
      { key: 'rules.slotPicker.knownNo' },
    ]);
  });

  describe('rank and rarity order', () => {
    it('orders every rank from untrained to legendary', () => {
      const rank = property(SKILL_PROPERTIES, SlotPropertyId.Rank);

      const values = Object.values(Proficiency).map((value) =>
        rank.value(skillRow({ id: 'x', name: 'X', rank: value })),
      );

      expect(comparisons(rank.kind, values).every((result) => result < 0)).toBe(true);
    });

    it('orders every rarity from common to unique', () => {
      const rarity = property(LANGUAGE_PROPERTIES, SlotPropertyId.Rarity);

      const values = Object.values(Rarity).map((value) =>
        rarity.value(languageRow({ id: 'x', name: 'X', rarity: value })),
      );

      expect(comparisons(rarity.kind, values).every((result) => result < 0)).toBe(true);
    });
  });
});
