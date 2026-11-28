import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import type { TableColumn } from './table-features';
import { cell, column, grid, header, key, menuItem, menuTrigger, openMenu, render } from './table-grid-fixture';
import type { Member } from './table-grid-fixture';

describe('Table grid', () => {
  describe('roles', () => {
    it('is a grid whose scroller is a focusable, labelled region', async () => {
      const { host } = await render();
      const scroller = host.querySelector('[role="region"]');
      expect(grid(host).getAttribute('role')).toBe('grid');
      expect(scroller?.getAttribute('tabindex')).toBe('0');
      expect(scroller?.getAttribute('aria-label')).toBe('Party');
    });

    it('gives each header cell the columnheader role', async () => {
      const { host } = await render();
      expect(header(host, 0).getAttribute('role')).toBe('columnheader');
      expect(header(host, 1).getAttribute('role')).toBe('columnheader');
    });

    it('puts aria-sort on the header cell of the sorted column only', async () => {
      const { host } = await render({ sorting: [{ column: 'name', descending: true }] });
      expect(header(host, 0).getAttribute('aria-sort')).toBe('descending');
      expect(header(host, 1).hasAttribute('aria-sort')).toBe(false);
    });

    it('counts the header row and the rows in aria-rowcount, and the columns in aria-colcount', async () => {
      const { host } = await render();
      expect(grid(host).getAttribute('aria-rowcount')).toBe('4');
      expect(grid(host).getAttribute('aria-colcount')).toBe('2');
    });

    it('counts the skeleton rows while loading and the one message row when empty', async () => {
      const loading = await render({ data: [], loading: true });
      expect(grid(loading.host).getAttribute('aria-rowcount')).toBe('6');
      TestBed.resetTestingModule();
      const empty = await render({ data: [] });
      expect(grid(empty.host).getAttribute('aria-rowcount')).toBe('2');
    });

    it('says the total is unknown while more rows can be fetched', async () => {
      const { host } = await render({ hasMore: true });
      expect(grid(host).getAttribute('aria-rowcount')).toBe('-1');
    });
  });

  describe('keyboard', () => {
    it('is one tab stop: the first cell', async () => {
      const { host } = await render();
      expect(header(host, 0).getAttribute('tabindex')).toBe('0');
      expect(header(host, 1).getAttribute('tabindex')).toBe('-1');
      expect(cell(host, 0, 0).getAttribute('tabindex')).toBe('-1');
    });

    it('moves along a row with the arrow keys', async () => {
      const { host } = await render();
      header(host, 0).focus();
      key(header(host, 0), 'ArrowRight');
      expect(document.activeElement).toBe(header(host, 1));
    });

    it('moves from the header into the rows and back with Up and Down', async () => {
      const { host } = await render();
      header(host, 1).focus();
      key(header(host, 1), 'ArrowDown');
      expect(document.activeElement).toBe(cell(host, 0, 1));
      key(cell(host, 0, 1), 'ArrowUp');
      expect(document.activeElement).toBe(header(host, 1));
    });

    it('goes to the last cell with Ctrl+End', async () => {
      const { host } = await render();
      header(host, 0).focus();
      header(host, 0).dispatchEvent(new KeyboardEvent('keydown', { key: 'End', ctrlKey: true, bubbles: true }));
      expect(document.activeElement).toBe(cell(host, 2, 1));
    });
  });

  describe('header menu', () => {
    it('offers a menu on a column that sorts, hides or filters, and none on one with nothing to do', async () => {
      const bare: ReadonlyArray<TableColumn<Member>> = column.columns([
        column.accessor('name', { header: 'Name', enableSorting: false }),
        column.accessor('level', { header: 'Level' }),
      ]);

      const { host } = await render({ columns: bare });
      expect(header(host, 0).querySelector('button')).toBeNull();
      expect(menuTrigger(host, 1).getAttribute('aria-label')).toBe('Options for Level');
    });

    it('sorts descending from the menu', async () => {
      const rendered = await render();
      await openMenu(rendered, 0);
      menuItem('Sort descending').click();
      await rendered.fixture.whenStable();
      expect(rendered.fixture.componentInstance.sorting()).toStrictEqual([{ column: 'name', descending: true }]);
    });

    it('clears the sort from the menu', async () => {
      const rendered = await render({ sorting: [{ column: 'name', descending: false }] });
      await openMenu(rendered, 0);
      menuItem('Clear sort').click();
      await rendered.fixture.whenStable();
      expect(rendered.fixture.componentInstance.sorting()).toStrictEqual([]);
    });

    it('hides the column from the menu', async () => {
      const rendered = await render();
      await openMenu(rendered, 1);
      menuItem('Hide column').click();
      await rendered.fixture.whenStable();
      expect(rendered.fixture.componentInstance.columnVisibility()).toStrictEqual(['level']);
      expect(rendered.host.querySelectorAll('thead th')).toHaveLength(1);
    });

    it('reports the column when Add filter is chosen', async () => {
      const rendered = await render();
      const requested: Array<string> = [];
      rendered.fixture.componentInstance.filterRequested.subscribe((id) => {
        requested.push(id);
      });
      await openMenu(rendered, 0);
      menuItem('Add filter').click();
      await rendered.fixture.whenStable();
      expect(requested).toStrictEqual(['name']);
    });
  });

  describe('focus and keys', () => {
    it('keeps the header buttons off the Tab order, so each header cell is the one stop', async () => {
      const { host } = await render();

      for (const button of host.querySelectorAll('thead button')) {
        expect(button.getAttribute('tabindex')).toBe('-1');
      }
    });

    it('sorts when Enter is pressed on the header cell', async () => {
      const rendered = await render();
      header(rendered.host, 0).focus();
      key(header(rendered.host, 0), 'Enter');
      await rendered.fixture.whenStable();
      expect(rendered.fixture.componentInstance.sorting()).toStrictEqual([{ column: 'name', descending: false }]);
    });

    it('announces Alt+Down on a header that has a menu', async () => {
      const { host } = await render();
      expect(header(host, 0).getAttribute('aria-keyshortcuts')).toBe('Alt+ArrowDown');
    });

    it('opens the menu on Alt+Down', async () => {
      const rendered = await render();
      header(rendered.host, 0).focus();
      header(rendered.host, 0).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, cancelable: true }),
      );
      await rendered.fixture.whenStable();
      expect(menuTrigger(rendered.host, 0).getAttribute('aria-expanded')).toBe('true');
    });

    it('takes focus back to the header cell when the menu closes', async () => {
      const rendered = await render();
      header(rendered.host, 0).focus();
      header(rendered.host, 0).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, cancelable: true }),
      );
      await rendered.fixture.whenStable();
      menuTrigger(rendered.host, 0).focus();
      key(menuTrigger(rendered.host, 0), 'Escape');
      await rendered.fixture.whenStable();
      await Promise.resolve();
      expect(document.activeElement).toBe(header(rendered.host, 0));
    });

    it('does nothing at the edge of the grid and goes along a row with Home and End', async () => {
      const { host } = await render();
      header(host, 0).focus();
      key(header(host, 0), 'ArrowLeft');
      key(header(host, 0), 'ArrowUp');
      expect(document.activeElement).toBe(header(host, 0));
      key(header(host, 0), 'End');
      expect(document.activeElement).toBe(header(host, 1));
      key(header(host, 1), 'Home');
      expect(document.activeElement).toBe(header(host, 0));
    });

    it('goes to the first cell with Ctrl+Home', async () => {
      const { host } = await render();
      cell(host, 2, 1).focus();
      cell(host, 2, 1).dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', ctrlKey: true, bubbles: true }));
      expect(document.activeElement).toBe(header(host, 0));
    });

    it('leaves focus on the next header after Hide column', async () => {
      const rendered = await render();
      await openMenu(rendered, 0);
      menuItem('Hide column').click();
      await rendered.fixture.whenStable();
      expect(document.activeElement).toBe(header(rendered.host, 0));
      expect(header(rendered.host, 0).textContent).toContain('Level');
    });
  });
});
