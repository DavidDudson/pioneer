import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { nameCells, stubLayout } from '../testing/origin-picker-testing';
import { provideRulesUiI18nTesting } from '../testing/provide-rich-text-testing';
import { SWAP_AMPHIBIOUS } from './familiar-abilities.fixtures';
import type { FamiliarSwapView, SwapFamiliarAbility } from './familiar-swap';
import { FamiliarSwap } from './familiar-swap.component';

const SWAP_NOTHING: SwapFamiliarAbility = async () => undefined;

async function render(
  options: { swaps?: ReadonlyArray<FamiliarSwapView>; spent?: boolean; swap?: SwapFamiliarAbility } = {},
): Promise<ComponentFixture<FamiliarSwap>> {
  TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting(), provideTanStackQuery(new QueryClient())] });
  const fixture = TestBed.createComponent(FamiliarSwap);
  fixture.componentRef.setInput('swaps', options.swaps ?? [SWAP_AMPHIBIOUS]);
  fixture.componentRef.setInput('spent', options.spent ?? false);
  fixture.componentRef.setInput('swap', options.swap ?? SWAP_NOTHING);
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  document.body.append(fixture.nativeElement as HTMLElement);
  await fixture.whenStable();

  return fixture;
}

function host(fixture: ComponentFixture<FamiliarSwap>): HTMLElement {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

function changeButton(fixture: ComponentFixture<FamiliarSwap>): HTMLButtonElement | undefined {
  return [...host(fixture).querySelectorAll('button')].find((each) => each.textContent.trim() === 'Change Amphibious');
}

async function choose(fixture: ComponentFixture<FamiliarSwap>, label: string): Promise<void> {
  changeButton(fixture)?.click();
  await fixture.whenStable();

  const cell = await vi.waitFor(() => {
    const found = nameCells(host(fixture)).find((each) => each.textContent.trim() === label);
    expect(found).toBeDefined();

    return found;
  });

  cell?.click();
  await fixture.whenStable();
}

describe(FamiliarSwap, () => {
  beforeEach(() => {
    stubLayout();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows nothing while there is nothing to change', async () => {
    const fixture = await render({ swaps: [] });

    expect(host(fixture).textContent.trim()).toBe('');
  });

  it('says the day’s change is used, and offers no button', async () => {
    const fixture = await render({ spent: true });

    expect(host(fixture).textContent).toContain('Already changed an ability today.');
    expect(changeButton(fixture)).toBeUndefined();
  });

  it('changes the slot to the ability picked, then closes and says so', async () => {
    const saved: Array<[string, string]> = [];
    let swapped = 0;

    const fixture = await render({
      swap: async (slot, selection) => {
        saved.push([slot, selection]);
      },
    });

    fixture.componentInstance.swapped.subscribe(() => {
      swapped += 1;
    });
    await choose(fixture, 'Lifelink');
    await vi.waitFor(() => {
      expect(swapped).toBe(1);
    });
    expect(saved).toStrictEqual([['familiar-ability:1', 'lifelink']]);
    expect(host(fixture).querySelector('pio-table-picker')).toBeNull();
  });

  it('closes the table and shows the failure beside the Change button when the change fails', async () => {
    const fixture = await render({
      swap: async () => {
        throw new Error('offline');
      },
    });

    await choose(fixture, 'Lifelink');
    await vi.waitFor(() => {
      expect(host(fixture).querySelector('fr-alert')?.textContent.trim()).not.toBe('');
    });
    expect(host(fixture).querySelector('pio-table-picker')).toBeNull();
    expect(changeButton(fixture)).toBeDefined();
  });
});
