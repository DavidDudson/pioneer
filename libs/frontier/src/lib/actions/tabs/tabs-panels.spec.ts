import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { TabsHost } from '../../testing/tabs-host';
import type { TabsHostTab } from '../../testing/tabs-host';
import { TabsAppearance, TabsOrientation } from './tabs-appearance';
import { Tabs } from './tabs.component';

interface Panelled {
  readonly fixture: ComponentFixture<TabsHost>;
  readonly list: HTMLElement;
  readonly tabs: ReadonlyArray<HTMLButtonElement>;
  readonly panels: ReadonlyArray<HTMLElement>;
}

const KINDS: ReadonlyArray<TabsHostTab> = [
  { label: 'Strikes', key: 'strikes' },
  { label: 'Spells', key: 'spells' },
  { label: 'Items', key: 'items' },
];

/** Renders three tabs with their panels and `spells` chosen. */
async function renderPanels(): Promise<Panelled> {
  const fixture = TestBed.createComponent(TabsHost);
  fixture.componentRef.setInput('mode', 'panel');
  fixture.componentRef.setInput('label', 'Kinds of action');
  fixture.componentRef.setInput('tabs', KINDS);
  fixture.componentRef.setInput('chosen', 'spells');
  await fixture.whenStable();
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  const host = fixture.nativeElement as HTMLElement;
  const list = host.querySelector<HTMLElement>('fr-tab-list');

  if (list === null) {
    throw new Error('fr-tab-list rendered nothing');
  }

  return {
    fixture,
    list,
    tabs: [...host.querySelectorAll('button')],
    panels: [...host.querySelectorAll<HTMLElement>('fr-tab-panel')],
  };
}

function tabAt(rendered: Panelled, index: number): HTMLButtonElement {
  const found = rendered.tabs[index];

  if (found === undefined) {
    throw new Error(`No tab at ${String(index)}`);
  }

  return found;
}

function panelAt(rendered: Panelled, index: number): HTMLElement {
  const found = rendered.panels[index];

  if (found === undefined) {
    throw new Error(`No panel at ${String(index)}`);
  }

  return found;
}

function pressOn(rendered: Panelled, key: string): void {
  document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  rendered.fixture.detectChanges();
}

describe(`${Tabs.name} in panel mode`, () => {
  it('is a labelled tablist of tabs with the chosen one selected', async () => {
    const rendered = await renderPanels();
    expect(rendered.list.getAttribute('role')).toBe('tablist');
    expect(rendered.list.getAttribute('aria-label')).toBe('Kinds of action');
    expect(rendered.list.getAttribute('aria-orientation')).toBe('horizontal');
    expect(rendered.tabs.map((tab) => tab.getAttribute('role'))).toStrictEqual(['tab', 'tab', 'tab']);
    expect(rendered.tabs.map((tab) => tab.getAttribute('aria-selected'))).toStrictEqual(['false', 'true', 'false']);
  });

  it('ties each tab to a tabpanel it controls, which the tab labels', async () => {
    const rendered = await renderPanels();

    for (const [index, tab] of rendered.tabs.entries()) {
      const panel = panelAt(rendered, index);
      expect(panel.getAttribute('role')).toBe('tabpanel');
      expect(tab.getAttribute('aria-controls')).toBe(panel.id);
      expect(panel.getAttribute('aria-labelledby')).toBe(tab.id);
      expect(panel.id).not.toBe('');
    }
  });

  it("shows only the chosen tab's panel", async () => {
    const rendered = await renderPanels();
    expect(rendered.panels.map((panel) => panel.hidden)).toStrictEqual([true, false, true]);
    expect(panelAt(rendered, 1).textContent.trim()).toBe('Spells');
    expect(panelAt(rendered, 0).textContent.trim()).toBe('');
  });

  it('chooses the tab that is pressed and shows its panel', async () => {
    const rendered = await renderPanels();
    tabAt(rendered, 2).click();
    await rendered.fixture.whenStable();
    expect(rendered.fixture.componentInstance.chosen()).toBe('items');
    expect(tabAt(rendered, 2).getAttribute('aria-selected')).toBe('true');
    expect(rendered.panels.map((panel) => panel.hidden)).toStrictEqual([true, true, false]);
  });

  it('is one Tab stop, on the chosen tab', async () => {
    const rendered = await renderPanels();
    expect(rendered.tabs.map((tab) => tab.getAttribute('tabindex'))).toStrictEqual(['-1', '0', '-1']);
  });

  it('makes the first tab the Tab stop, with every panel hidden, when no tab is chosen', async () => {
    const rendered = await renderPanels();
    rendered.fixture.componentRef.setInput('chosen', undefined);
    await rendered.fixture.whenStable();
    expect(rendered.tabs.map((tab) => tab.getAttribute('tabindex'))).toStrictEqual(['0', '-1', '-1']);
    expect(rendered.tabs.map((tab) => tab.getAttribute('aria-selected'))).toStrictEqual(['false', 'false', 'false']);
    expect(rendered.panels.map((panel) => panel.hidden)).toStrictEqual([true, true, true]);
  });

  it('moves the Tab stop and the panel with the chosen value, however it changes', async () => {
    const rendered = await renderPanels();
    tabAt(rendered, 2).click();
    await rendered.fixture.whenStable();
    expect(rendered.tabs.map((tab) => tab.getAttribute('tabindex'))).toStrictEqual(['-1', '-1', '0']);

    rendered.fixture.componentRef.setInput('chosen', 'strikes');
    await rendered.fixture.whenStable();
    expect(rendered.tabs.map((tab) => tab.getAttribute('aria-selected'))).toStrictEqual(['true', 'false', 'false']);
    expect(rendered.tabs.map((tab) => tab.getAttribute('tabindex'))).toStrictEqual(['0', '-1', '-1']);
    expect(rendered.panels.map((panel) => panel.hidden)).toStrictEqual([false, true, true]);
  });

  it('keeps tab roles and aria-current to their own mode', async () => {
    const rendered = await renderPanels();
    expect(rendered.tabs.map((tab) => tab.hasAttribute('aria-current'))).toStrictEqual([false, false, false]);
    expect(rendered.list.querySelector('a')).toBeNull();
  });

  it('moves focus with the arrow keys, Home and End, without choosing', async () => {
    const rendered = await renderPanels();
    tabAt(rendered, 1).focus();
    pressOn(rendered, 'ArrowRight');
    expect(document.activeElement).toBe(tabAt(rendered, 2));
    pressOn(rendered, 'Home');
    expect(document.activeElement).toBe(tabAt(rendered, 0));
    pressOn(rendered, 'End');
    expect(document.activeElement).toBe(tabAt(rendered, 2));
    await rendered.fixture.whenStable();
    expect(rendered.fixture.componentInstance.chosen()).toBe('spells');
  });

  it('moves focus with Up and Down when vertical', async () => {
    const rendered = await renderPanels();
    rendered.fixture.componentRef.setInput('orientation', TabsOrientation.Vertical);
    await rendered.fixture.whenStable();
    expect(rendered.list.getAttribute('aria-orientation')).toBe('vertical');

    tabAt(rendered, 0).focus();
    pressOn(rendered, 'ArrowDown');
    expect(document.activeElement).toBe(tabAt(rendered, 1));
    pressOn(rendered, 'ArrowRight');
    expect(document.activeElement).toBe(tabAt(rendered, 1));
  });

  it('fills the chosen tab with the accent when its appearance is segment', async () => {
    const rendered = await renderPanels();
    rendered.fixture.componentRef.setInput('appearance', TabsAppearance.Segment);
    await rendered.fixture.whenStable();
    expect([...tabAt(rendered, 1).classList]).toContain('bg-accent-solid');
    expect([...tabAt(rendered, 0).classList]).not.toContain('bg-accent-solid');
  });
});
