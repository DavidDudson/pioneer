import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DWARF_LANGUAGE_ROWS } from '../testing/languages-fixtures';
import { nameCells, stubLayout } from '../testing/origin-picker-testing';
import { provideRulesUiI18nTesting } from '../testing/provide-rich-text-testing';
import type { AddLanguage } from './language-add.component';
import { LanguageAdd } from './language-add.component';

async function render(open: number, add: AddLanguage = async () => undefined): Promise<ComponentFixture<LanguageAdd>> {
  TestBed.configureTestingModule({
    providers: [provideTanStackQuery(new QueryClient()), provideRulesUiI18nTesting()],
  });
  const fixture = TestBed.createComponent(LanguageAdd);
  fixture.componentRef.setInput('rows', DWARF_LANGUAGE_ROWS);
  fixture.componentRef.setInput('open', open);
  fixture.componentRef.setInput('add', add);
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  document.body.append(fixture.nativeElement as HTMLElement);
  await fixture.whenStable();

  return fixture;
}

function host(fixture: ComponentFixture<LanguageAdd>): HTMLElement {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

function addButton(fixture: ComponentFixture<LanguageAdd>): HTMLButtonElement | undefined {
  return [...host(fixture).querySelectorAll('button')].find((each) => each.textContent.trim() === 'Add language');
}

function searchBox(fixture: ComponentFixture<LanguageAdd>): HTMLElement | null {
  return host(fixture).querySelector<HTMLElement>('pio-table-picker input');
}

/** Presses Add language and waits for the picker. */
async function openPicker(fixture: ComponentFixture<LanguageAdd>): Promise<void> {
  addButton(fixture)?.click();
  await fixture.whenStable();
}

async function choose(fixture: ComponentFixture<LanguageAdd>, label: string): Promise<void> {
  const cell = await vi.waitFor(() => {
    const found = nameCells(host(fixture)).find((each) => each.textContent.trim() === label);
    expect(found).toBeDefined();

    return found;
  });

  cell?.click();
  await fixture.whenStable();
}

describe(LanguageAdd, () => {
  beforeEach(() => {
    stubLayout();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows nothing when no languages are left to add', async () => {
    const fixture = await render(0);
    expect(addButton(fixture)).toBeUndefined();
  });

  it('says how many are left, and shows the table in place, focused, when Add language is pressed', async () => {
    const fixture = await render(2);
    expect(host(fixture).textContent).toContain('2 languages left to add');

    await openPicker(fixture);
    expect(document.activeElement).toBe(searchBox(fixture));
    expect(addButton(fixture)).toBeUndefined();
  });

  it('offers each language with its rarity and whether it is known', async () => {
    const fixture = await render(1);
    await openPicker(fixture);

    await vi.waitFor(() => {
      expect(host(fixture).querySelector('fr-picker-row')?.textContent).toContain('Uncommon');
    });
  });

  it('adds the picked language, then closes and says so', async () => {
    const saved: Array<string> = [];
    let added = 0;

    const fixture = await render(1, async (language) => {
      saved.push(language);
    });

    fixture.componentInstance.added.subscribe(() => {
      added += 1;
    });
    await openPicker(fixture);

    await choose(fixture, 'Elven');
    await vi.waitFor(() => {
      expect(added).toBe(1);
    });
    expect(saved).toStrictEqual(['elven']);
    expect(searchBox(fixture)).toBeNull();
  });

  it('keeps the picker in place with the failure beside it when saving fails', async () => {
    const fixture = await render(1, async () => {
      throw new Error('offline');
    });

    await openPicker(fixture);

    await choose(fixture, 'Elven');
    await vi.waitFor(() => {
      expect(host(fixture).querySelector('fr-alert')).not.toBeNull();
    });
    expect(host(fixture).querySelector('pio-table-picker')).not.toBeNull();
  });

  it('closes on Escape and returns focus to Add language', async () => {
    const fixture = await render(1);
    await openPicker(fixture);

    searchBox(fixture)?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(document.activeElement).toBe(addButton(fixture));
  });
});
