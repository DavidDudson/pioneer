import { describe, expect, it, vi } from 'vitest';

import {
  add,
  button,
  chips,
  LEVELS,
  menuFields,
  menuGroups,
  menuHasSearch,
  operator,
  panel,
  press,
  RARE,
  render,
  type,
} from './filter-bar-testing';
import type { Rendered } from './filter-bar-testing';
import { FilterBar } from './filter-bar.component';
import { FilterOperator } from './filter-bar.types';
import type { FilterCondition } from './filter-bar.types';

/** Renders the bar and starts a draft chip on `field`, as the Add filter menu does. */
async function drafted(field: string, value?: ReadonlyArray<FilterCondition>): Promise<Rendered> {
  const rendered = await render(value);
  await add(rendered, field);

  return rendered;
}

describe(FilterBar, () => {
  it('shows each filter as a chip reading field, operator and values', async () => {
    const { host } = await render([RARE, LEVELS]);
    expect(chips(host)).toStrictEqual(['Rarity is Rare', 'Level is between 3 to 5']);
  });

  it('has only the Add filter button when nothing is set', async () => {
    const { host } = await render();
    expect(chips(host)).toStrictEqual([]);
    expect(() => button('Clear all')).toThrow('Expected a button named Clear all');
    expect(panel(host)).toBeNull();
  });

  it('lists the properties in a searchable menu, grouped, ungrouped first', async () => {
    const rendered = await render();
    await press(rendered, /^Add filter/u);

    expect(menuGroups()).toContain('Filter by');
    expect(menuGroups()).toContain('Details');
    expect(menuHasSearch()).toBe(true);
    expect(menuFields().slice(0, 2)).toStrictEqual(['Rarity', 'Trait']);
  });

  it('makes a draft chip from a picked property and opens its editor, with no filter yet', async () => {
    const rendered = await render();
    await add(rendered, 'Rarity');

    expect(rendered.value()).toStrictEqual([]);
    expect(chips(rendered.host)).toStrictEqual(['Rarity is']);
    expect(panel(rendered.host)).not.toBeNull();
  });

  it('adds a set filter as its value is picked, with no Apply', async () => {
    const rendered = await drafted('Rarity');
    await press(rendered, 'Rare (3)');
    expect(rendered.value()).toStrictEqual([RARE]);
    expect(() => button('Apply')).toThrow('Expected a button named Apply');
  });

  it('adds is empty with no value, as a finished chip with no editor to fill', async () => {
    const rendered = await drafted('Holder');
    expect(rendered.value()).toStrictEqual([]);
    await operator(rendered, 'Holder', 'is empty');

    expect(rendered.value()).toStrictEqual([{ field: 'holder', operator: 'isEmpty', values: [] }]);
    expect(chips(rendered.host)).toStrictEqual(['Holder is empty']);
  });

  it('keeps is empty until a holder is chosen again', async () => {
    const rendered = await render([{ field: 'holder', operator: FilterOperator.Is, values: ['kyra'] }]);
    await operator(rendered, 'Holder', 'is empty');
    expect(rendered.value()).toStrictEqual([{ field: 'holder', operator: 'isEmpty', values: [] }]);
    await operator(rendered, 'Holder', 'is');
    expect(rendered.value()).toStrictEqual([{ field: 'holder', operator: 'isEmpty', values: [] }]);
  });

  it('keeps the editor open on the filter just added, and closes it on Done', async () => {
    const rendered = await drafted('Rarity');
    await press(rendered, 'Common (12)');
    expect(panel(rendered.host)).not.toBeNull();
    await operator(rendered, 'Rarity', 'is any of');
    await press(rendered, 'Rare (3)');
    expect(rendered.value()).toStrictEqual([{ field: 'rarity', operator: 'isAnyOf', values: ['common', 'rare'] }]);
    await press(rendered, 'Done');
    expect(panel(rendered.host)).toBeNull();
    expect(rendered.value()).toHaveLength(1);
  });

  it('changes the operator of a draft before it has a value', async () => {
    const rendered = await drafted('Rarity');
    await operator(rendered, 'Rarity', 'is not');
    await press(rendered, 'Rare (3)');
    expect(rendered.value()).toStrictEqual([{ field: 'rarity', operator: 'isNot', values: ['rare'] }]);
  });

  it('keeps the first value when is any of narrows to is', async () => {
    const rendered = await render([{ field: 'rarity', operator: FilterOperator.IsAnyOf, values: ['rare', 'common'] }]);
    await operator(rendered, 'Rarity', 'is');
    expect(rendered.value()).toStrictEqual([RARE]);
  });

  it('adds a range filter with an open end', async () => {
    const rendered = await drafted('Level');
    await operator(rendered, 'Level', 'is between');
    await type(rendered, 'Minimum', '3');
    expect(rendered.value()).toStrictEqual([{ field: 'level', operator: 'between', values: ['3', ''] }]);
    expect(chips(rendered.host)).toStrictEqual(['Level is between from 3']);
  });

  it('adds a flag filter from a segmented yes or no', async () => {
    const rendered = await drafted('Consumable');
    await press(rendered, 'Yes');
    expect(rendered.value()).toStrictEqual([{ field: 'consumable', operator: 'is', values: ['yes'] }]);
  });

  it('adds a date filter from date boxes', async () => {
    const rendered = await drafted('Released');
    await operator(rendered, 'Released', 'is between');
    await type(rendered, 'Minimum', '2026-01-02');
    await type(rendered, 'Maximum', '2026-03-04');
    expect(rendered.value()).toStrictEqual([
      { field: 'released', operator: 'between', values: ['2026-01-02', '2026-03-04'] },
    ]);
  });

  it('adds a text filter once the typing settles', async () => {
    const rendered = await drafted('Name');
    await type(rendered, 'Name', 'kyra');
    await vi.waitFor(() => {
      expect(rendered.value()).toStrictEqual([{ field: 'name', operator: 'is', values: ['kyra'] }]);
    });
  });

  it('shows up to 8 options as a toggle group and more as a searchable list', async () => {
    const rendered = await drafted('Rarity');
    expect(rendered.host.querySelector('fr-toggle-group')).not.toBeNull();
    expect(rendered.host.querySelector('fr-combobox')).toBeNull();
    await press(rendered, 'Done');
    await add(rendered, 'Trait');
    expect(rendered.host.querySelector('fr-toggle-group')).toBeNull();
    expect(rendered.host.querySelector('fr-combobox')).not.toBeNull();
  });

  it('changes a filter in place as its values change, starting from its values', async () => {
    const rendered = await render([RARE, LEVELS]);
    await press(rendered, 'Rare');
    expect(button('Rare (3)').getAttribute('aria-pressed')).toBe('true');
    await press(rendered, 'Common (12)');
    expect(rendered.value()).toStrictEqual([{ field: 'rarity', operator: 'is', values: ['common'] }, LEVELS]);
  });

  it('drops a filter whose values were all cleared when the editor is closed', async () => {
    const rendered = await render([RARE, LEVELS]);
    await press(rendered, 'Rare');
    await press(rendered, 'Rare (3)');
    expect(rendered.value()).toStrictEqual([RARE, LEVELS]);
    await press(rendered, 'Done');
    expect(rendered.value()).toStrictEqual([LEVELS]);
  });

  it('removes one filter, or all of them', async () => {
    const rendered = await render([RARE, LEVELS]);
    await press(rendered, 'Remove filter: Rarity is Rare');
    expect(rendered.value()).toStrictEqual([LEVELS]);
    await press(rendered, 'Clear all');
    expect(rendered.value()).toStrictEqual([]);
  });

  it('drops a draft chip that is removed', async () => {
    const rendered = await drafted('Rarity');
    await press(rendered, 'Remove filter: Rarity is');
    expect(chips(rendered.host)).toStrictEqual([]);
    expect(panel(rendered.host)).toBeNull();
  });

  it('opens Add filter on a slash, but not while typing in a box', async () => {
    const rendered = await render();
    const input = document.createElement('input');
    document.body.append(input);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }));
    await rendered.fixture.whenStable();
    expect(document.querySelector('.cdk-overlay-container fr-filter-menu')).toBeNull();
    input.remove();

    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: '/', bubbles: true }));
    await rendered.fixture.whenStable();
    expect(document.querySelector('.cdk-overlay-container fr-filter-menu')).not.toBeNull();
  });
});
