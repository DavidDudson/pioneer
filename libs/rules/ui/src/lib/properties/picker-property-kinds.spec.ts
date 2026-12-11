import type { PropertyContext, PropertyKind } from '@pioneer/frontier/data';
import { describe, expect, it } from 'vitest';

import { words } from './message-line';
import { PICKER_PROPERTY_KINDS, PickerPropertyKindId } from './picker-property-kinds';

/** German, so a plain comma join cannot pass for the locale's own list. */
const LIST = new Intl.ListFormat('de', { style: 'long', type: 'conjunction' });

const CONTEXT: PropertyContext = {
  compareText: (left, right) => left.localeCompare(right),
  formatNumber: (value, options) => (options?.signDisplay === 'exceptZero' && value > 0 ? `+${value}` : String(value)),
  formatList: (items) => LIST.format(items),
  formatDate: (value) => value.toString(),
  translate: (key, params) => (params === undefined ? key : `${key} ${JSON.stringify(params)}`),
};

function kind(id: string): PropertyKind {
  const found = PICKER_PROPERTY_KINDS.find((candidate) => candidate.id === id);

  if (found === undefined) {
    throw new Error(`No kind "${id}".`);
  }

  return found;
}

describe('the modifier kind', () => {
  const modifier = kind(PickerPropertyKindId.Modifier);

  it('orders by the number, and a modifier that is not there first', () => {
    expect(modifier.compare(-1, 2, CONTEXT)).toBeLessThan(0);
    expect(modifier.compare(undefined, -1, CONTEXT)).toBeLessThan(0);
    expect(modifier.compare(undefined, undefined, CONTEXT)).toBe(0);
  });

  it('reads with its sign, and nothing when it is not there', () => {
    expect(modifier.text(3, CONTEXT)).toBe('+3');
    expect(modifier.text(0, CONTEXT)).toBe('0');
    expect(modifier.text(undefined, CONTEXT)).toBe('');
  });
});

describe('the amount kind', () => {
  const amount = kind(PickerPropertyKindId.Amount);

  it('orders by the number, whatever the unit says', () => {
    expect(amount.compare({ key: 'unit.hp', value: 6 }, { key: 'unit.hp', value: 10 }, CONTEXT)).toBeLessThan(0);
  });

  it('reads as the unit message filled with the number', () => {
    expect(amount.text({ key: 'unit.hp', value: 6 }, CONTEXT)).toBe('unit.hp {"value":"6"}');
  });
});

describe('the messages kind', () => {
  const messages = kind(PickerPropertyKindId.Messages);

  it('reads and orders by the words the messages translate to', () => {
    expect(messages.text([words('Arcana'), { key: 'skills.more', params: { count: 2 } }], CONTEXT)).toBe(
      'rules.messageLine.words {"text":"Arcana"} und skills.more {"count":2}',
    );
    expect(messages.compare([{ key: 'a' }], [{ key: 'b' }], CONTEXT)).toBeLessThan(0);
  });
});

describe('the boosts kind', () => {
  const boosts = kind(PickerPropertyKindId.Boosts);

  it('orders by how many boosts there are', () => {
    expect(boosts.compare([['dex']], [['dex'], ['str', 'int']], CONTEXT)).toBeLessThan(0);
  });

  it('reads each boost as its choices', () => {
    expect(boosts.text([['str', 'int'], ['dex']], CONTEXT)).toBe('str/int und dex');
  });
});

describe('the count kind', () => {
  const count = kind(PickerPropertyKindId.Count);

  it('orders by how full the count is, not by its size', () => {
    expect(count.compare({ used: 1, max: 4, label: '' }, { used: 1, max: 2, label: '' }, CONTEXT)).toBeLessThan(0);
    expect(count.compare({ used: 0, max: 0, label: '' }, { used: 0, max: 3, label: '' }, CONTEXT)).toBe(0);
  });

  it('reads as the figures', () => {
    expect(count.text({ used: 1, max: 2, label: 'Slots' }, CONTEXT)).toBe('1 / 2');
  });
});

describe('the ordered lines kind', () => {
  const ordered = kind(PickerPropertyKindId.OrderedLines);

  it('orders by the number, whatever the words say', () => {
    expect(
      ordered.compare({ order: 1, lines: [{ key: 'z' }] }, { order: 2, lines: [{ key: 'a' }] }, CONTEXT),
    ).toBeLessThan(0);
  });

  it('reads as the words of its lines', () => {
    expect(ordered.text({ order: 1, lines: [{ key: 'a' }, { key: 'b' }] }, CONTEXT)).toBe('a und b');
  });
});
