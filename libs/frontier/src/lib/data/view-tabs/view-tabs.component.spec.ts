import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { describe, expect, it } from 'vitest';

import type { ComponentInputs } from '../../testing/component-inputs';
import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { TableViewKey } from '../table-view/table-view-keys';
import { ViewTabs } from './view-tabs.component';
import type { ViewTab } from './view-tabs.component';

const VIEWS: ReadonlyArray<ViewTab> = [
  {
    name: 'Casters',
    params: { [TableViewKey.Columns]: 'name,lvl', [TableViewKey.Sort]: '-lvl', [TableViewKey.Facets]: 'class:wizard' },
  },
  { name: 'Newest', params: { [TableViewKey.Sort]: '-lvl' } },
];

interface Rendered {
  readonly fixture: ComponentFixture<ViewTabs>;
  readonly host: HTMLElement;
  readonly router: Router;
}

async function render(inputs: ComponentInputs<ViewTabs> = {}): Promise<Rendered> {
  TestBed.configureTestingModule({
    providers: [...provideFrontierI18nTesting(), provideRouter([{ path: '**', children: [] }])],
  });
  const router = TestBed.inject(Router);
  await router.navigateByUrl('/list');
  const fixture = TestBed.createComponent(ViewTabs);
  fixture.componentRef.setInput('views', VIEWS);

  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }

  await fixture.whenStable();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return { fixture, host: fixture.nativeElement as HTMLElement, router };
}

function links(host: HTMLElement): ReadonlyArray<HTMLAnchorElement> {
  return [...host.querySelectorAll('a')];
}

function hrefs(host: HTMLElement): ReadonlyArray<string> {
  return links(host).map((link) => link.getAttribute('href') ?? '');
}

/** Each tab's `aria-current`, empty for a tab that is not the current page. */
function currents(host: HTMLElement): ReadonlyArray<string> {
  return links(host).map((link) => link.getAttribute('aria-current') ?? '');
}

function nameBox(host: HTMLElement): HTMLInputElement {
  const found = host.querySelector('input');

  if (found === null) {
    throw new Error('No name box');
  }

  return found;
}

function button(host: HTMLElement, name: string): HTMLButtonElement {
  const found = [...host.querySelectorAll('button')].find((candidate) => candidate.textContent.trim() === name);

  if (found === undefined) {
    throw new Error(`No button ${name}`);
  }

  return found;
}

describe('view tabs', () => {
  it('lists a tab per saved view, each a link that carries the view as c, s and f', async () => {
    const { host } = await render();

    expect(links(host).map((link) => link.textContent.trim())).toStrictEqual(['Casters', 'Newest']);
    expect(hrefs(host).map((href) => decodeURIComponent(href))).toStrictEqual([
      '/list?c=name,lvl&s=-lvl&f=class:wizard',
      '/list?s=-lvl',
    ]);
  });

  it('marks only the current view as the current page', async () => {
    const { host } = await render({ current: 'Newest' });

    expect(currents(host)).toStrictEqual(['', 'page']);
  });

  it('says which view was pressed and leaves the navigation to the link', async () => {
    const { fixture, host, router } = await render();
    const used: Array<string> = [];
    fixture.componentInstance.used.subscribe((name) => {
      used.push(name);
    });
    links(host)[1]?.click();
    await fixture.whenStable();

    expect(used).toStrictEqual(['Newest']);
    expect(router.url).toBe('/list?s=-lvl');
  });

  it('does not say a view was pressed when the click opens it elsewhere', async () => {
    const { fixture, host } = await render();
    const used: Array<string> = [];
    fixture.componentInstance.used.subscribe((name) => {
      used.push(name);
    });
    links(host)[1]?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }));
    await fixture.whenStable();

    expect(used).toStrictEqual([]);
  });

  it('shows no tabs and no name box when there is nothing to show and it is not editable', async () => {
    const { host } = await render({ views: [] });

    expect(host.querySelector('fr-tab-list')).toBeNull();
    expect(host.querySelector('input')).toBeNull();
  });

  it('saves the name as typed, trimmed, once it is committed', async () => {
    const { fixture, host } = await render({ editable: true });
    const saved: Array<string> = [];
    fixture.componentInstance.saved.subscribe((name) => {
      saved.push(name);
    });
    const input = nameBox(host);

    input.value = '  Healers ';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    button(host, 'Save view').click();
    await fixture.whenStable();

    expect(saved).toStrictEqual(['Healers']);
  });

  it('keeps Save off for a blank name, and for a new name once the list is full', async () => {
    const { fixture, host } = await render({ editable: true, savedNames: ['A', 'B'], maxSaved: 2 });
    const input = nameBox(host);

    expect(button(host, 'Save view').disabled).toBe(true);
    input.value = 'C';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(button(host, 'Save view').disabled).toBe(true);
    input.value = 'B';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(button(host, 'Save view').disabled).toBe(false);
  });

  it('keeps Save off for a name over the limit and on at the limit', async () => {
    const { fixture, host } = await render({ editable: true, maxNameLength: 4 });
    const input = nameBox(host);
    input.value = 'Fives';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(button(host, 'Save view').disabled).toBe(true);
    input.value = 'Four';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(button(host, 'Save view').disabled).toBe(false);
  });

  it('removes the current view', async () => {
    const { fixture, host } = await render({ editable: true, current: 'Casters' });
    const removed: Array<string> = [];
    fixture.componentInstance.removed.subscribe((name) => {
      removed.push(name);
    });
    host.querySelector<HTMLButtonElement>('button[aria-label="Remove view Casters"]')?.click();

    expect(removed).toStrictEqual(['Casters']);
  });
});
