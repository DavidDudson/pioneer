/** Helpers for the sheet specs that move between tabs. */
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, onTestFinished, vi } from 'vitest';

import { present } from './sheet-page-harness';

export function textOf(element: Element | null | undefined): string {
  return element?.textContent.replaceAll(/\s+/gu, ' ').trim() ?? '';
}

/** The open tab's regions: each heading, and whether it labels its region. */
export function regionsOf(root: HTMLElement): Array<Array<string | boolean>> {
  return [...root.querySelectorAll('router-outlet ~ * section')].map((region) => {
    const heading = present(region.querySelector('h2'));

    return [heading.textContent.trim(), region.getAttribute('aria-labelledby') === heading.id];
  });
}

export async function settle(): Promise<void> {
  await TestBed.inject(ApplicationRef).whenStable();
}

/** Renders once, without waiting for the app to settle: after a failed request a region's retry can keep it busy. */
export function render(): void {
  TestBed.inject(ApplicationRef).tick();
}

/** Follows the sheet tab named `name` and waits for its first section. */
export async function openTab(root: HTMLElement, name: string, firstSection: string): Promise<void> {
  const nav = present(root.querySelector('fr-tab-list[aria-label="Sheet mode"]'));
  present([...nav.querySelectorAll('a')].find((link) => link.textContent.trim() === name)).click();
  await vi.waitFor(async () => {
    await settle();
    expect(regionsOf(root)[0]?.[0]).toBe(firstSection);
  });
}

/**
 * Opens the sheet's triple-dot menu and returns its panel, which the overlay puts outside the sheet's root. Waits for
 * the trigger, which renders with the header.
 */
export async function openSheetActions(root: HTMLElement): Promise<HTMLElement> {
  const trigger = await vi.waitFor(() =>
    present(root.querySelector<HTMLButtonElement>('pio-sheet-header-actions button[aria-label="Sheet actions"]')),
  );

  trigger.click();

  return vi.waitFor(() => {
    render();

    return present(document.querySelector<HTMLElement>('[role="group"][aria-label="Sheet actions"]'));
  });
}

const DIALOG_METHODS = ['show', 'showModal', 'close'];

/** Gives jsdom the dialog methods and the `ResizeObserver` a drawer or modal opens its panel with, until the test ends. */
export function fakeDialog(): void {
  for (const name of DIALOG_METHODS) {
    Object.defineProperty(HTMLDialogElement.prototype, name, {
      configurable: true,
      value(this: HTMLDialogElement): void {
        this.toggleAttribute('open', name !== 'close');
      },
    });
  }

  vi.stubGlobal(
    'ResizeObserver',
    class {
      private readonly observed = new Set<Element>();

      public observe(target: Element): void {
        this.observed.add(target);
      }

      public unobserve(target: Element): void {
        this.observed.delete(target);
      }

      public disconnect(): void {
        this.observed.clear();
      }
    },
  );
  onTestFinished(() => {
    vi.unstubAllGlobals();

    for (const name of DIALOG_METHODS) {
      Reflect.deleteProperty(HTMLDialogElement.prototype, name);
    }
  });
}

/** Opens the character configuration drawer from the sheet's actions menu and waits for its sections to render. */
export async function openConfiguration(root: HTMLElement): Promise<void> {
  fakeDialog();
  const menu = await openSheetActions(root);
  present([...menu.querySelectorAll('button')].find((button) => textOf(button) === 'Character configuration')).click();
  await settle();
  await vi.waitFor(() => {
    render();
    present(document.querySelector('pio-sheet-custom-effects'));
  });
}

/** Follows the Plan tab's level tab for `level` (0 is the base character) and waits for its section. */
export async function openLevel(root: HTMLElement, level: number): Promise<void> {
  const nav = present(root.querySelector('fr-tab-list[aria-label="Levels"]'));
  const name = level === 0 ? 'Base character' : `Level ${level}`;
  // A marked level adds its marker after the name, and Level 1 is no prefix of Level 10 once the space is in.
  present(
    [...nav.querySelectorAll('a')].find((link) => textOf(link) === name || textOf(link).startsWith(`${name} `)),
  ).click();
  await vi.waitFor(async () => {
    await settle();

    const region = present(
      root.querySelector(
        level === 0 ? 'section[aria-labelledby="sheet-identity"]' : `section[aria-labelledby="sheet-level-${level}"]`,
      ),
    );

    expect(region.closest('.hidden')).toBeNull();
  });
}

/** Opens the Actions subtab named `kind` ("Basic actions", "Features and feats"), waiting for it to render. */
export async function openActionKind(root: HTMLElement, kind: string): Promise<void> {
  const tab = await vi.waitFor(() =>
    present([...root.querySelectorAll<HTMLElement>('[role="tab"]')].find((candidate) => textOf(candidate) === kind)),
  );

  tab.click();
  await settle();
  render();
}

/** The hover summary of the action row named `name`, which the row opens when its name takes focus. */
export async function summaryOf(root: HTMLElement, name: string): Promise<string> {
  const row = await vi.waitFor(() =>
    present([...root.querySelectorAll('pio-action-row')].find((candidate) => textOf(candidate).includes(name))),
  );

  present(row.querySelector('fr-hover-card a, fr-hover-card fr-text')).dispatchEvent(
    new FocusEvent('focusin', { bubbles: true }),
  );

  return vi.waitFor(() => {
    render();

    return textOf(present(document.querySelector('pio-action-summary')));
  });
}
