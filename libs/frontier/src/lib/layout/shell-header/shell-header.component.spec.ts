import { ApplicationRef, createComponent, EnvironmentInjector, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, onTestFinished } from 'vitest';

import { projectBySelector } from '../../testing/project-by-selector';
import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { stubElementLayout } from '../../testing/stub-layout';
import { HeaderCrumbs } from '../header-crumbs/header-crumbs';
import { ShellPanelState } from '../shell-panel/shell-panel-state';
import { ShellWidth } from '../shell-width/shell-width';
import { ShellHeader } from './shell-header.component';

async function render(
  inputs: Readonly<Record<string, boolean | string>> = {},
  onHeight: (height: number) => void = () => undefined,
): Promise<HTMLElement> {
  const search = document.createElement('input');
  search.setAttribute('frShellSearch', '');

  const component = createComponent(ShellHeader, {
    environmentInjector: TestBed.inject(EnvironmentInjector),
    hostElement: document.createElement('header'),
    projectableNodes: projectBySelector(ShellHeader, [search]),
  });

  onTestFinished(() => {
    component.destroy();
  });
  component.setInput('brand', 'Pioneer');
  component.setInput('mainId', 'main');

  for (const [name, value] of Object.entries(inputs)) {
    component.setInput(name, value);
  }

  component.instance.heightChange.subscribe(onHeight);
  const appRef = TestBed.inject(ApplicationRef);
  appRef.attachView(component.hostView);
  await appRef.whenStable();

  const host: HTMLElement = component.location.nativeElement;

  return host;
}

describe(ShellHeader, () => {
  beforeEach(() => {
    localStorage.removeItem('fr-shell-panel-minimised');
    TestBed.configureTestingModule({
      providers: [provideFrontierI18nTesting(), provideRouter([]), HeaderCrumbs, ShellPanelState, ShellWidth],
    });
  });

  it('skips to the element it is given', async () => {
    const header = await render();
    expect(header.querySelector('a')?.getAttribute('href')).toBe('#main');
  });

  it('shows the trail a page published, and nothing without one', async () => {
    const empty = await render();
    expect(empty.querySelector('fr-breadcrumbs')).toBeNull();

    const release = TestBed.inject(HeaderCrumbs).show(signal([{ label: 'Characters' }]));
    onTestFinished(release);
    const shown = await render();
    expect(shown.querySelector('fr-breadcrumbs')).not.toBeNull();
  });

  it('opens the search in place of the crumbs, and closes it on Escape', async () => {
    const header = await render({ searchAvailable: true });
    const search = header.querySelector<HTMLElement>('[frShellSearch]');
    document.body.append(header);
    onTestFinished(() => {
      header.remove();
    });
    header.querySelector<HTMLElement>('button[aria-label="Search"]')?.click();
    await TestBed.inject(ApplicationRef).whenStable();
    expect(search?.closest('div')?.className).toContain('flex-1');
    expect(document.activeElement).toBe(search);

    search?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await TestBed.inject(ApplicationRef).whenStable();
    expect(search?.closest('div')?.className).toContain('hidden');
  });

  it('has a plain button for the panel only while the page has one, named by what it does', async () => {
    const without = await render();
    expect(without.querySelector('button[aria-label="Hide Party"]')).toBeNull();

    const header = await render({ panelAvailable: true, panelLabel: 'Party' });
    const button = header.querySelector<HTMLElement>('button[aria-label="Hide Party"]');
    expect(button).not.toBeNull();
    expect(header.querySelector('[aria-haspopup]')).toBeNull();

    button?.click();
    await TestBed.inject(ApplicationRef).whenStable();
    expect(header.querySelector('button[aria-label="Show Party"]')).not.toBeNull();
  });

  it('reports its height once rendered', async () => {
    stubElementLayout({ offsetHeight: 56, width: 0, height: 0 });
    const heights: Array<number> = [];
    await render({}, (height) => {
      heights.push(height);
    });
    expect(heights[0]).toBe(56);
  });
});
