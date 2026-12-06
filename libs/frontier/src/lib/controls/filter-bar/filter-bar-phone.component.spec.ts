import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { button, LEVELS, press, RARE, readonlyCross, render } from './filter-bar-testing';
import { FilterBar } from './filter-bar.component';

/** Stands in for the browser's observer, which the test DOM lacks and the drawer watches its row with. */
class StubResizeObserver {
  // A browser global: the call itself is the behaviour, nothing to read back.
  public readonly observe = vi.fn<() => void>();
  public readonly unobserve = vi.fn<() => void>();
  public readonly disconnect = vi.fn<() => void>();
}

const DIALOG_METHODS = ['show', 'showModal', 'close'];

describe(`${FilterBar.name} below lg`, () => {
  // The test DOM has no dialog methods either, and the drawer's `<dialog>` opens on the first press of Filters.
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', StubResizeObserver);

    for (const name of DIALOG_METHODS) {
      Object.defineProperty(HTMLDialogElement.prototype, name, { configurable: true, value: (): void => undefined });
    }
  });

  afterEach(() => {
    vi.unstubAllGlobals();

    for (const name of DIALOG_METHODS) {
      Reflect.deleteProperty(HTMLDialogElement.prototype, name);
    }
  });

  it('keeps the filters as read-only removable chips, with a Filters button counting them', async () => {
    const rendered = await render([RARE, LEVELS]);
    const readonlyChips = [...rendered.host.querySelectorAll('fr-filter-chip')].slice(2);

    expect(readonlyChips).toHaveLength(2);
    expect(readonlyChips.map((chip) => chip.querySelectorAll('button').length)).toStrictEqual([1, 1]);
    expect(button('Filters (2)')).toBeDefined();
  });

  it('removes a filter from a read-only chip', async () => {
    const rendered = await render([RARE, LEVELS]);

    readonlyCross(rendered, 0).click();
    await rendered.fixture.whenStable();

    expect(rendered.value()).toStrictEqual([LEVELS]);
  });

  it('shows one drawer row per filter and changes the filter from it', async () => {
    const rendered = await render([RARE, LEVELS]);
    await press(rendered, 'Filters (2)');
    const rows = rendered.host.querySelectorAll('fr-filter-drawer-row');

    expect(rows).toHaveLength(2);

    const unique = [...rows.item(0).querySelectorAll('button')].find((candidate) =>
      candidate.textContent.includes('Unique'),
    );

    unique?.click();
    await rendered.fixture.whenStable();

    expect(rendered.value()[0]).toStrictEqual({ field: 'rarity', operator: 'is', values: ['unique'] });
  });

  it('removes a filter from its drawer row', async () => {
    const rendered = await render([RARE, LEVELS]);
    await press(rendered, 'Filters (2)');
    await press(rendered, 'Remove filter: Level');

    expect(rendered.value()).toStrictEqual([RARE]);
  });

  it('adds a filter from the menu in the drawer, as a draft row that joins with its first value', async () => {
    const rendered = await render();
    await press(rendered, 'Filters (0)');
    const menu = [...rendered.host.querySelectorAll('fr-filter-drawer-row')];

    expect(menu).toHaveLength(0);

    const pick = [...rendered.host.querySelectorAll('fr-filter-menu button')].find(
      (candidate) => candidate.textContent.trim() === 'Rarity',
    );

    pick?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await rendered.fixture.whenStable();

    expect(rendered.host.querySelectorAll('fr-filter-drawer-row').length).toBeGreaterThan(0);
    expect(rendered.value()).toStrictEqual([]);
  });
});
