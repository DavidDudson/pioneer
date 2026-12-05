import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { FilterCondition } from '@pioneer/frontier';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { describe, expect, it } from 'vitest';

import type { CharacterListShown } from '../character-list';
import {
  ALL_CHARACTERS,
  CHARACTER_COLUMNS,
  CHARACTER_FIELDS,
  COMFORTABLE,
  FILTERED_CHARACTERS,
  FILTERS,
  loaded,
  NO_CHARACTERS,
  NO_MATCHES,
  pagesOf,
  pending,
} from '../testing/character-list-fixtures';
import { provideCharacterUiI18nTesting } from '../testing/provide-character-ui-testing';
import { CharacterListView } from './character-list-view.component';

/** What the view is given besides the fields: the list, the chips and whether a next page waits. */
interface Shown {
  readonly list?: CharacterListShown | undefined;
  readonly filters?: ReadonlyArray<FilterCondition>;
  readonly more?: boolean;
}

async function render(shown: Shown = {}): Promise<ComponentFixture<CharacterListView>> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideTanStackQuery(new QueryClient()), ...provideCharacterUiI18nTesting()],
  });
  const fixture = TestBed.createComponent(CharacterListView);
  fixture.componentRef.setInput('fields', CHARACTER_FIELDS);
  fixture.componentRef.setInput('filters', shown.filters ?? []);
  fixture.componentRef.setInput('search', '');
  fixture.componentRef.setInput('columns', CHARACTER_COLUMNS);
  fixture.componentRef.setInput('sorting', []);
  fixture.componentRef.setInput('visible', undefined);
  fixture.componentRef.setInput('density', COMFORTABLE);
  fixture.componentRef.setInput('presets', []);
  fixture.componentRef.setInput('views', []);
  fixture.componentRef.setInput('currentView', undefined);
  fixture.componentRef.setInput('savedNames', []);
  fixture.componentRef.setInput(
    'list',
    'list' in shown && shown.list === undefined ? pending() : loaded(shown.list ?? ALL_CHARACTERS),
  );
  fixture.componentRef.setInput('pages', pagesOf(shown.more ?? false));
  await fixture.whenStable();

  return fixture;
}

// SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
const element = (fixture: ComponentFixture<CharacterListView>): HTMLElement => fixture.nativeElement as HTMLElement;

/** Whether the table's *Load more* button is on show: its footer is in the page either way, and hidden without more. */
function loadMoreShown(fixture: ComponentFixture<CharacterListView>): boolean {
  const footer = [...element(fixture).querySelectorAll('fr-table div')].find((each) =>
    each.textContent.includes('Load more'),
  );

  return footer?.classList.contains('hidden') === false;
}

const text = (fixture: ComponentFixture<CharacterListView>): string => element(fixture).textContent;

describe(CharacterListView, () => {
  it('shows a row for each character and how many there are', async () => {
    const fixture = await render();

    expect(text(fixture)).toContain('Kyra');
    expect(text(fixture)).toContain('Valeros');
    expect(text(fixture)).toContain('3 characters');
  });

  it('shows the chips it is given', async () => {
    const fixture = await render({ filters: FILTERS, list: FILTERED_CHARACTERS });

    expect(text(fixture)).toContain('Fighter');
    expect(text(fixture)).toContain('2 characters');
  });

  it('shows a skeleton table while the first page loads', async () => {
    const fixture = await render({ list: undefined });

    expect(element(fixture).querySelectorAll('fr-skeleton').length).toBeGreaterThan(0);
    expect(text(fixture)).not.toContain('Kyra');
  });

  it('says there are no characters yet when none are listed and nothing filters', async () => {
    const fixture = await render({ list: NO_CHARACTERS });

    expect(text(fixture)).toContain('No characters yet.');
    expect(text(fixture)).not.toContain('Clear filters');
  });

  it('offers to clear the filters when they leave none', async () => {
    const fixture = await render({ filters: FILTERS, list: NO_MATCHES });

    expect(text(fixture)).toContain('No characters match these filters.');
    expect(text(fixture)).toContain('Clear filters');
  });

  it('says every chip and the words were cleared', async () => {
    const fixture = await render({ filters: FILTERS, list: NO_MATCHES });
    let cleared = 0;
    fixture.componentInstance.cleared.subscribe(() => {
      cleared += 1;
    });

    const clear = [...element(fixture).querySelectorAll('button')].find(
      (button) => button.textContent.trim() === 'Clear filters',
    );

    clear?.click();

    expect(cleared).toBe(1);
  });

  it('offers the saved views as tabs and reports a press, a removal and a save', async () => {
    const fixture = await render();
    fixture.componentRef.setInput('views', [{ name: 'Casters', params: {} }]);
    fixture.componentRef.setInput('currentView', 'Casters');
    await fixture.whenStable();
    const used: Array<string> = [];
    const removed: Array<string> = [];
    fixture.componentInstance.viewUsed.subscribe((name) => {
      used.push(name);
    });
    fixture.componentInstance.viewRemoved.subscribe((name) => {
      removed.push(name);
    });
    const tab = [...element(fixture).querySelectorAll('a')].find((link) => link.textContent.trim() === 'Casters');
    tab?.click();
    element(fixture).querySelector<HTMLButtonElement>('button[aria-label="Remove view Casters"]')?.click();

    expect(tab?.getAttribute('aria-current')).toBe('page');
    expect(used).toStrictEqual(['Casters']);
    expect(removed).toStrictEqual(['Casters']);
  });

  it('loads the next page in place only while there is one', async () => {
    const without = await render();
    expect(loadMoreShown(without)).toBe(false);

    TestBed.resetTestingModule();
    const withMore = await render({ more: true });
    expect(loadMoreShown(withMore)).toBe(true);
  });
});
