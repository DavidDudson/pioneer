import { describe, expect, it } from 'vitest';

import type { TableColumn } from './table-features';
import { column, grid, menuItem, menuTrigger, openMenu, render } from './table-grid-fixture';
import type { Member } from './table-grid-fixture';

describe('Table grid menu and counts', () => {
  describe('menu entries', () => {
    it('offers no Hide column on the last visible column', async () => {
      const rendered = await render({ columnVisibility: ['name'] });
      await openMenu(rendered, 0);
      expect(() => menuItem('Hide column')).toThrow('Hide column');
    });

    it('disables the entry for the sort a column already has', async () => {
      const rendered = await render({ sorting: [{ column: 'name', descending: false }] });
      await openMenu(rendered, 0);
      expect(menuItem('Sort ascending').getAttribute('aria-disabled')).toBe('true');
      expect(menuItem('Sort descending').getAttribute('aria-disabled')).not.toBe('true');
      expect(menuItem('Clear sort').getAttribute('aria-disabled')).not.toBe('true');
    });

    it('disables Clear sort on an unsorted column', async () => {
      const rendered = await render();
      await openMenu(rendered, 0);
      expect(menuItem('Clear sort').getAttribute('aria-disabled')).toBe('true');
    });

    it('sorts ascending from the menu, replacing the other sorted columns', async () => {
      const rendered = await render({
        sorting: [
          { column: 'level', descending: true },
          { column: 'name', descending: true },
        ],
      });

      await openMenu(rendered, 0);
      menuItem('Sort ascending').click();
      await rendered.fixture.whenStable();
      expect(rendered.fixture.componentInstance.sorting()).toStrictEqual([{ column: 'name', descending: false }]);
    });

    it('names the trigger generically for a header that is not a message key', async () => {
      const rich: ReadonlyArray<TableColumn<Member>> = column.columns([
        column.accessor('name', { id: 'rank', header: () => 'Rank' }),
        column.accessor('level', { header: 'Level' }),
      ]);

      const { host } = await render({ columns: rich });
      expect(menuTrigger(host, 0).getAttribute('aria-label')).toBe('Column options');
    });
  });

  describe('row counts', () => {
    it.each([
      { name: 'rows with more to fetch', inputs: { hasMore: true }, count: '-1' },
      { name: 'an empty body with more to fetch', inputs: { data: [], hasMore: true }, count: '2' },
      { name: 'a failed body', inputs: { data: [], failed: true }, count: '2' },
    ])('is $count for $name', async ({ inputs, count }) => {
      const { host } = await render(inputs);
      expect(grid(host).getAttribute('aria-rowcount')).toBe(count);
    });

    it('numbers the rows from the header on', async () => {
      const { host } = await render();
      const indexes = [...host.querySelectorAll('tr')].map((row) => row.getAttribute('aria-rowindex'));
      expect(indexes).toStrictEqual(['1', '2', '3', '4']);
    });
  });
});
