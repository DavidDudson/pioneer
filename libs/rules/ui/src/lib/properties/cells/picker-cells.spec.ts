import { Rarity } from '@pioneer/rules/sdk';
import { describe, expect, it } from 'vitest';

import { renderCell } from '../../testing/render-cell';
import { SLOT_FACTS } from '../../testing/slot-picker-fixtures';
import { AmountCell } from './amount-cell.component';
import { BoostsCell } from './boosts-cell.component';
import { CountCell } from './count-cell.component';
import { MessageChipsCell } from './message-chips-cell.component';
import { ModifierCell } from './modifier-cell.component';
import { OrderedLinesCell } from './ordered-lines-cell.component';
import { SlotTraitsCell } from './slot-traits-cell.component';

const chipTexts = (host: HTMLElement): ReadonlyArray<string> =>
  [...host.querySelectorAll('fr-badge')].map((chip) => chip.textContent.trim());

describe(ModifierCell, () => {
  it.each([
    [3, ['+3']],
    [0, ['0']],
    [-1, ['-1']],
    [undefined, []],
  ])('shows %s as %j', async (value, expected) => {
    const host = await renderCell(ModifierCell, { value });

    expect(chipTexts(host)).toStrictEqual(expected);
  });
});

describe(AmountCell, () => {
  it('fills the unit message with the number', async () => {
    const host = await renderCell(AmountCell, { value: { key: 'rules.originPicker.hitPointsValue', value: 8 } });

    expect(chipTexts(host)).toStrictEqual(['8 HP']);
  });
});

describe(MessageChipsCell, () => {
  it('translates each line with its parameters', async () => {
    const host = await renderCell(MessageChipsCell, {
      value: [{ key: 'rules.originPicker.versatile' }, { key: 'rules.slotPicker.replacedBy', params: { name: 'Foo' } }],
    });

    expect(chipTexts(host)).toStrictEqual(['Versatile', 'Replaced by Foo']);
  });
});

describe(CountCell, () => {
  it('shows the count out of the total and names what it counts', async () => {
    const host = await renderCell(CountCell, { value: { used: 1, max: 2, label: 'Hands used' } });

    expect(host.textContent).toContain('1 of 2');
    expect(host.querySelector('[aria-label="Hands used"]')).not.toBeNull();
  });
});

describe(OrderedLinesCell, () => {
  it('translates each line, whatever the order', async () => {
    const host = await renderCell(OrderedLinesCell, {
      value: { order: 3, lines: [{ key: 'rules.originPicker.versatile' }] },
    });

    expect(chipTexts(host)).toStrictEqual(['Versatile']);
  });
});

describe(BoostsCell, () => {
  it('shows one badge per boost', async () => {
    const host = await renderCell(BoostsCell, { value: [['dex'], ['int', 'wis']] });

    expect(host.querySelectorAll('fr-badge')).toHaveLength(2);
  });
});

describe(SlotTraitsCell, () => {
  it('puts the replaced-by flag before the rarity and the traits', async () => {
    const host = await renderCell(SlotTraitsCell, {
      entity: { facts: { ...SLOT_FACTS, rarity: Rarity.Uncommon, replacedBy: ['Foo'] } },
    });

    expect(chipTexts(host)).toStrictEqual(['Replaced by Foo', 'Uncommon', 'Fire', 'Magical']);
  });

  it('shows only the traits of a common entry', async () => {
    const host = await renderCell(SlotTraitsCell, { entity: { facts: { ...SLOT_FACTS, rarity: Rarity.Common } } });

    expect(chipTexts(host)).toStrictEqual(['Fire', 'Magical']);
  });

  it('shows nothing for an option no entry stands behind', async () => {
    const host = await renderCell(SlotTraitsCell, { entity: { facts: undefined } });

    expect(chipTexts(host)).toStrictEqual([]);
  });
});
