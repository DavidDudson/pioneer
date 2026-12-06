import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';

import type { ComponentInputs } from '../../testing/component-inputs';
import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { tableColumns } from './table-features';
import type { TableColumn } from './table-features';
import { Table } from './table.component';

export interface Member {
  readonly id: string;
  readonly name: string;
  readonly level: number;
}

const PARTY: ReadonlyArray<Member> = [
  { id: 'valeros', name: 'Valeros', level: 3 },
  { id: 'kyra', name: 'Kyra', level: 2 },
  { id: 'merisiel', name: 'Merisiel', level: 4 },
];

export const column = tableColumns<Member>();

const COLUMNS: ReadonlyArray<TableColumn<Member>> = column.columns([
  column.accessor('name', { header: 'Name', meta: { hideable: true, filterable: true } }),
  column.accessor('level', { header: 'Level', meta: { hideable: true } }),
]);

export interface Rendered {
  readonly fixture: ComponentFixture<Table<Member>>;
  readonly host: HTMLElement;
}

export async function render(inputs: ComponentInputs<Table<Member>> = {}): Promise<Rendered> {
  TestBed.configureTestingModule({ providers: [...provideFrontierI18nTesting()] });
  const fixture = TestBed.createComponent(Table<Member>);
  fixture.componentRef.setInput('data', PARTY);
  fixture.componentRef.setInput('columns', COLUMNS);
  fixture.componentRef.setInput('caption', 'Party');

  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }

  await fixture.whenStable();

  const host: unknown = fixture.nativeElement;

  if (!(host instanceof HTMLElement)) {
    throw new TypeError('Expected the fixture to render into an HTMLElement');
  }

  return { fixture, host };
}

export function grid(host: HTMLElement): HTMLElement {
  const found = host.querySelector<HTMLElement>('table');

  if (found === null) {
    throw new Error('Expected a table');
  }

  return found;
}

export function header(host: HTMLElement, index: number): HTMLElement {
  const found = host.querySelectorAll<HTMLElement>('thead th')[index];

  if (found === undefined) {
    throw new Error(`Expected header ${index}`);
  }

  return found;
}

export function cell(host: HTMLElement, row: number, index: number): HTMLElement {
  const found = host.querySelectorAll('tbody tr')[row]?.querySelectorAll<HTMLElement>('td')[index];

  if (found === undefined) {
    throw new Error(`Expected cell ${row},${index}`);
  }

  return found;
}

export function key(target: HTMLElement, name: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
}

export function menuTrigger(host: HTMLElement, index: number): HTMLButtonElement {
  const found = header(host, index).querySelector<HTMLButtonElement>('button[aria-haspopup]');

  if (found === null) {
    throw new Error(`Expected a menu trigger on header ${index}`);
  }

  return found;
}

export async function openMenu({ fixture, host }: Rendered, index: number): Promise<void> {
  menuTrigger(host, index).click();
  await fixture.whenStable();
}

export function menuItem(label: string): HTMLElement {
  const found = [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
    (item) => item.textContent.trim() === label,
  );

  if (found === undefined) {
    throw new Error(`Expected a ${label} menu item`);
  }

  return found;
}
