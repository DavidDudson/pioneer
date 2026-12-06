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
  column.accessor('name', { header: 'Name' }),
  column.accessor('level', { header: 'Level', enableSorting: false }),
]);

/** Both columns can be hidden, so the table has a *Columns* panel. */
const HIDEABLE: ReadonlyArray<TableColumn<Member>> = column.columns([
  column.accessor('name', { header: 'Name', meta: { hideable: true } }),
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

function headers(host: HTMLElement): Array<HTMLTableCellElement> {
  return [...host.querySelectorAll<HTMLTableCellElement>('thead th')];
}

function nameHeader(host: HTMLElement): HTMLTableCellElement {
  const [header] = headers(host);

  if (header === undefined) {
    throw new Error('Expected a Name header');
  }

  return header;
}

/** Each body row's cell text, in order. */
function rows(host: HTMLElement): Array<Array<string>> {
  return [...host.querySelectorAll('tbody tr')].map((row) =>
    [...row.querySelectorAll('td')].map((cell) => cell.textContent.trim()),
  );
}

/** The Name column, top to bottom. */
function names(host: HTMLElement): Array<string> {
  return [...host.querySelectorAll('tbody tr td:first-child')].map((cell) => cell.textContent.trim());
}

/** Presses the Name header `times` times. */
async function sortByName({ fixture, host }: Rendered, times = 1): Promise<void> {
  for (let press = 0; press < times; press += 1) {
    nameHeader(host).querySelector('button')?.click();
    // oxlint-disable-next-line no-await-in-loop -- each press renders before the next
    await fixture.whenStable();
  }
}

async function renderHideable(inputs: ComponentInputs<Table<Member>> = {}): Promise<Rendered> {
  return render({ columns: HIDEABLE, ...inputs });
}

describe(Table, () => {
  it('renders a semantic table named by its caption', async () => {
    const { host } = await render();
    const table = host.querySelector('table');
    expect(table?.querySelector(':scope > caption')?.textContent.trim()).toBe('Party');
    expect(headers(host).map((header) => header.getAttribute('scope'))).toStrictEqual(['col', 'col']);
    expect(headers(host).map((header) => header.textContent.trim())).toStrictEqual(['Name', 'Level']);
  });

  it('sets the table in the UI role', async () => {
    const { host } = await render();
    expect(host.querySelector('table')?.classList).toContain('font-ui');
  });

  it('sets the table in tabular, lining figures, so a column of numbers aligns', async () => {
    const { host } = await render();
    expect(host.querySelector('table')?.className).toContain('tabular-nums');
    expect(host.querySelector('table')?.className).toContain('lining-nums');
  });

  it('renders one row per item in data order, a cell per column', async () => {
    const { host } = await render();
    expect(rows(host)).toStrictEqual([
      ['Valeros', '3'],
      ['Kyra', '2'],
      ['Merisiel', '4'],
    ]);
  });

  it('hides the caption visually but keeps it as the name', async () => {
    const { host } = await render({ hideCaption: true });
    const caption = host.querySelector('caption');
    expect(caption?.textContent.trim()).toBe('Party');
    expect(caption?.classList).toContain('sr-only');
  });

  it('renders a header row and one empty-state row with no data', async () => {
    const { host } = await render({ data: [] });
    expect(headers(host)).toHaveLength(2);
    expect(rows(host)).toStrictEqual([['Nothing here yet.']]);
  });

  it('follows new data', async () => {
    const { fixture, host } = await render();
    fixture.componentRef.setInput('data', [{ id: 'seoni', name: 'Seoni', level: 3 }]);
    await fixture.whenStable();
    expect(rows(host)).toStrictEqual([['Seoni', '3']]);
  });

  it('marks no column as sorted at first', async () => {
    const { host } = await render();
    expect(headers(host).map((header) => header.hasAttribute('aria-sort'))).toStrictEqual([false, false]);
  });

  it('sorts ascending on the first press of a header', async () => {
    const rendered = await render();
    await sortByName(rendered);
    expect(nameHeader(rendered.host).getAttribute('aria-sort')).toBe('ascending');
    expect(names(rendered.host)).toStrictEqual(['Kyra', 'Merisiel', 'Valeros']);
  });

  it('sorts descending on the second press', async () => {
    const rendered = await render();
    await sortByName(rendered, 2);
    expect(nameHeader(rendered.host).getAttribute('aria-sort')).toBe('descending');
    expect(names(rendered.host)).toStrictEqual(['Valeros', 'Merisiel', 'Kyra']);
  });

  it('goes back to data order on the third press', async () => {
    const rendered = await render();
    await sortByName(rendered, 3);
    expect(nameHeader(rendered.host).hasAttribute('aria-sort')).toBe(false);
    expect(names(rendered.host)).toStrictEqual(['Valeros', 'Kyra', 'Merisiel']);
  });

  it('reports the sort a press makes through the sort model', async () => {
    const rendered = await render();
    await sortByName(rendered, 2);
    expect(rendered.fixture.componentInstance.sorting()).toStrictEqual([{ column: 'name', descending: true }]);
  });

  it('shows the sort it is given', async () => {
    const rendered = await render({ sorting: [{ column: 'name', descending: true }] });
    expect(nameHeader(rendered.host).getAttribute('aria-sort')).toBe('descending');
    expect(names(rendered.host)).toStrictEqual(['Valeros', 'Merisiel', 'Kyra']);
  });

  it('keeps a sort when data changes', async () => {
    const rendered = await render();
    await sortByName(rendered);
    rendered.fixture.componentRef.setInput('data', [...PARTY, { id: 'amiri', name: 'Amiri', level: 1 }]);
    await rendered.fixture.whenStable();
    expect(names(rendered.host)).toStrictEqual(['Amiri', 'Kyra', 'Merisiel', 'Valeros']);
  });

  describe('column visibility and order', () => {
    it('shows every column when nothing was chosen', async () => {
      const { host } = await renderHideable();
      expect(headers(host).map((header) => header.textContent.trim())).toStrictEqual(['Name', 'Level']);
    });

    it("has no Columns panel of its own: choosing is the toolbar's", async () => {
      const { host } = await renderHideable();
      expect(host.querySelector('fr-toggle-button')).toBeNull();
    });

    it('shows the columns the model lists, in its order', async () => {
      const { host } = await renderHideable({ visibleColumns: ['level', 'name'] });
      expect(headers(host).map((header) => header.textContent.trim())).toStrictEqual(['Level', 'Name']);
      expect(rows(host)[0]).toStrictEqual(['3', 'Valeros']);
    });

    it('leaves out a column the model does not list', async () => {
      const { host } = await renderHideable({ visibleColumns: ['level'] });
      expect(headers(host).map((header) => header.textContent.trim())).toStrictEqual(['Level']);
      expect(rows(host)).toStrictEqual([['3'], ['2'], ['4']]);
    });

    it('starts without a column its schema marks defaultHidden', async () => {
      const hiddenColumns: ReadonlyArray<TableColumn<Member>> = column.columns([
        column.accessor('name', { header: 'Name' }),
        column.accessor('level', { header: 'Level', meta: { defaultHidden: true } }),
      ]);

      const { host } = await render({ columns: hiddenColumns });
      expect(headers(host)).toHaveLength(1);
    });

    it('keeps a column that cannot be hidden, at its place, though the model leaves it out', async () => {
      const pinned: ReadonlyArray<TableColumn<Member>> = column.columns([
        column.accessor('name', { header: 'Name' }),
        column.accessor('level', { header: 'Level', meta: { hideable: true } }),
      ]);

      const { host } = await render({ columns: pinned, visibleColumns: ['level'] });
      expect(headers(host).map((header) => header.textContent.trim())).toStrictEqual(['Name', 'Level']);
    });

    it('ignores ids that are not columns and shows the defaults when none is left', async () => {
      const { host } = await renderHideable({ visibleColumns: ['ghost'] });
      expect(headers(host)).toHaveLength(2);
    });

    it('shows a column once, however often the model lists it', async () => {
      const { host } = await renderHideable({ visibleColumns: ['level', 'level', 'name'] });
      expect(headers(host).map((header) => header.textContent.trim())).toStrictEqual(['Level', 'Name']);
    });
  });
});
