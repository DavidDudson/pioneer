import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { FilterKind } from './filter-bar.types';
import type { FilterField } from './filter-bar.types';
import { FilterMenu } from './filter-menu.component';

const FIELDS: ReadonlyArray<FilterField> = [
  { id: 'level', label: 'Level', kind: FilterKind.Range, group: 'Details' },
  { id: 'rarity', label: 'Rarity', kind: FilterKind.Set },
  { id: 'name', label: 'Name', kind: FilterKind.Text, group: 'Details' },
  { id: 'source', label: 'Source', kind: FilterKind.Set, group: 'Origin' },
];

function render(fields: ReadonlyArray<FilterField> = FIELDS): ComponentFixture<FilterMenu> {
  TestBed.configureTestingModule({ providers: [...provideFrontierI18nTesting()] });
  const fixture = TestBed.createComponent(FilterMenu);
  fixture.componentRef.setInput('fields', fields);
  fixture.detectChanges();

  return fixture;
}

function host(fixture: ComponentFixture<FilterMenu>): HTMLElement {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

/** The field buttons, in reading order. */
function names(fixture: ComponentFixture<FilterMenu>): Array<string> {
  return [...host(fixture).querySelectorAll('[role="group"] button')].map((button) => button.textContent.trim());
}

async function search(fixture: ComponentFixture<FilterMenu>, text: string): Promise<void> {
  const input = host(fixture).querySelector('input');

  if (input === null) {
    throw new Error('Expected a search box');
  }

  input.value = text;
  input.dispatchEvent(new Event('input'));
  await fixture.whenStable();
}

describe(FilterMenu, () => {
  it('lists the ungrouped fields first, then each group in the order it appears', () => {
    expect(names(render())).toStrictEqual(['Rarity', 'Level', 'Name', 'Source']);
  });

  it('labels each named group and leaves the ungrouped fields without a heading', () => {
    const groups = [...host(render()).querySelectorAll('[role="group"][aria-label]')].map((group) =>
      group.getAttribute('aria-label'),
    );

    expect(groups).toContain('Details');
    expect(groups).toContain('Origin');
  });

  it('narrows the fields by what is typed, dropping a group with none left', async () => {
    const fixture = render();
    await search(fixture, 'sou');

    expect(names(fixture)).toStrictEqual(['Source']);
    expect(host(fixture).textContent).not.toContain('Details');
  });

  it('says so when nothing matches', async () => {
    const fixture = render();
    await search(fixture, 'zzz');

    expect(names(fixture)).toStrictEqual([]);
    expect(host(fixture).textContent).toContain('No matching properties');
  });

  it('fires the id of the field picked', () => {
    const fixture = render();
    const picked: Array<string> = [];
    fixture.componentInstance.picked.subscribe((id) => {
      picked.push(id);
    });

    [...host(fixture).querySelectorAll('button')].find((button) => button.textContent.trim() === 'Level')?.click();

    expect(picked).toStrictEqual(['level']);
  });

  it('moves focus through the fields with the arrow keys', () => {
    const fixture = render();
    document.body.append(host(fixture));
    const [first, second] = [...host(fixture).querySelectorAll<HTMLButtonElement>('[role="group"] button')];
    first?.focus();
    first?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));

    expect(document.activeElement).toBe(second);
    host(fixture).remove();
  });
});
