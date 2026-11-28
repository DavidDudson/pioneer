import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import type { ComponentInputs } from '../../testing/component-inputs';
import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { tableColumns } from './table-features';
import type { TableColumn } from './table-features';
import { Table } from './table.component';

interface Member {
  readonly id: string;
  readonly name: string;
  readonly level: number;
}

const PARTY: ReadonlyArray<Member> = [
  { id: 'valeros', name: 'Valeros', level: 3 },
  { id: 'kyra', name: 'Kyra', level: 2 },
  { id: 'merisiel', name: 'Merisiel', level: 4 },
];

const column = tableColumns<Member>();

const COLUMNS: ReadonlyArray<TableColumn<Member>> = column.columns([
  column.accessor('name', { header: 'Name', meta: { hideable: true, filterable: true } }),
  column.accessor('level', { header: 'Level', meta: { hideable: true } }),
]);

interface Rendered {
  readonly fixture: ComponentFixture<Table<Member>>;
  readonly host: HTMLElement;
}

async function render(inputs: ComponentInputs<Table<Member>> = {}): Promise<Rendered> {
  TestBed.configureTestingModule({ providers: [...provideFrontierI18nTesting()] });
  const fixture = TestBed.createComponent(Table<Member>);
  fixture.componentRef.setInput('data', PARTY);
  fixture.componentRef.setInput('columns', COLUMNS);
  fixture.componentRef.setInput('caption', 'Party');

  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }

  await fixture.whenStable();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

function grid(host: HTMLElement): HTMLElement {
  const found = host.querySelector<HTMLElement>('table');

  if (found === null) {
    throw new Error('Expected a table');
  }

  return found;
}

function header(host: HTMLElement, index: number): HTMLElement {
  const found = host.querySelectorAll<HTMLElement>('thead th')[index];

  if (found === undefined) {
    throw new Error(`Expected header ${index}`);
  }

  return found;
}

function cell(host: HTMLElement, row: number, index: number): HTMLElement {
  const found = host.querySelectorAll('tbody tr')[row]?.querySelectorAll<HTMLElement>('td')[index];

  if (found === undefined) {
    throw new Error(`Expected cell ${row},${index}`);
  }

  return found;
}

function key(target: HTMLElement, name: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
}

function menuTrigger(host: HTMLElement, index: number): HTMLButtonElement {
  const found = header(host, index).querySelector<HTMLButtonElement>('button[aria-haspopup]');

  if (found === null) {
    throw new Error(`Expected a menu trigger on header ${index}`);
  }

  return found;
}

async function openMenu({ fixture, host }: Rendered, index: number): Promise<void> {
  menuTrigger(host, index).click();
  await fixture.whenStable();
}

function menuItem(label: string): HTMLElement {
  const found = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
    (item) => item.textContent.trim() === label,
  );

  if (found === undefined) {
    throw new Error(`Expected a ${label} menu item`);
  }

  return found;
}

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

    it('opens the menu on Alt+Down', async () => {
      const rendered = await render();
      header(rendered.host, 0).focus();
      header(rendered.host, 0).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, cancelable: true }),
      );
      await rendered.fixture.whenStable();
      expect(menuTrigger(rendered.host, 0).getAttribute('aria-expanded')).toBe('true');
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
