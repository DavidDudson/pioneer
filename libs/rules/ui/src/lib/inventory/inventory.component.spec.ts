import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { CHOSEN_RUNES_INVENTORY, FIGHTER_INVENTORY, RESIZED_INVENTORY } from '../testing/inventory-fixtures';
import { provideRulesUiI18nTesting } from '../testing/provide-rich-text-testing';
import { InventoryPlacement } from './inventory-line';
import type { InventoryGroup, InventoryLine } from './inventory-line';
import { InventoryView } from './inventory.component';

async function render(groups: ReadonlyArray<InventoryGroup> | undefined): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: [provideRulesUiI18nTesting()] });
  const fixture: ComponentFixture<InventoryView> = TestBed.createComponent(InventoryView);
  fixture.componentRef.setInput('groups', groups);
  await fixture.whenStable();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

/** Each line's own texts, not those of what it holds. */
function lineTexts(row: Element): Array<string> {
  return [...row.querySelectorAll('fr-text')]
    .values()
    .filter((part) => part.closest('pio-inventory-row') === row)
    .map((part) => part.textContent.trim())
    .toArray();
}

function rows(host: HTMLElement): Array<Array<string>> {
  return [...host.querySelectorAll('pio-inventory-row')].map((row) => lineTexts(row));
}

describe(InventoryView, () => {
  it('groups items under worn, held, stowed and dropped', async () => {
    const host = await render(FIGHTER_INVENTORY);
    const headings = [...host.querySelectorAll('fr-heading')].map((heading) => heading.textContent.trim());
    expect(headings).toStrictEqual(['Worn', 'Held', 'Stowed', 'Dropped']);
  });

  it('shows each item with how many and its Bulk, the rules way', async () => {
    const shown = rows(await render(FIGHTER_INVENTORY));
    expect(shown[0]).toStrictEqual(['+1 Resilient Leather Armor', '× 1', 'Invested', 'Bulk 1']);
    expect(shown[2]).toStrictEqual(['Backpack', '× 1', 'Bulk —']);
    expect(shown[3]).toStrictEqual(['Climbing rope', '(Rope)', '× 1', 'Bulk L']);
  });

  it('says how many hands a held item takes, and marks an invested one', async () => {
    const shown = rows(await render(FIGHTER_INVENTORY));
    expect(shown[1]).toStrictEqual(['Cloak of Elvenkind', '× 1', 'Invested', 'Bulk L']);
    expect(shown.find(([name]) => name?.endsWith('Longsword') === true)).toStrictEqual([
      '+1 Greater Striking Flaming Longsword',
      '× 1',
      'in 1 hand',
      'Bulk 1',
    ]);
  });

  it("names an item with its runes, and a renamed one's content beside it", async () => {
    const runes = { potency: 2, fundamental: [], property: [{ name: 'Shadow', choice: undefined }] };
    const [worn] = FIGHTER_INVENTORY;
    const armor = { ...worn?.lines[0], name: 'Lucky coat', contentName: 'Leather Armor', runes };
    // SAFETY: armor spreads the fighter's first inventory line and only overrides name, contentName and runes, so it keeps every InventoryLine field.
    const shown = rows(await render([{ placement: InventoryPlacement.Worn, lines: [armor as InventoryLine] }]));
    expect(shown[0]?.slice(0, 2)).toStrictEqual(['Lucky coat', '(+2 Shadow Leather Armor)']);
  });

  it('names each rune etched for a choice with it, so two etchings of one rune read as two', async () => {
    const shown = rows(await render(CHOSEN_RUNES_INVENTORY));
    expect(shown[0]?.[0]).toBe('Energy Resistant (fire) Energy Resistant (cold) Leather Armor');
  });

  it('lists what a container holds beneath it, nested as deep as it goes', async () => {
    const host = await render(FIGHTER_INVENTORY);
    // Only the backpack holds anything, so every nested row is inside it.
    const nested = [...host.querySelectorAll('pio-inventory-row pio-inventory-row')];
    const inside = nested.map((row) => lineTexts(row).at(0));
    expect(inside).toStrictEqual(['Climbing rope', 'Belt Pouch', 'Chalk']);
  });

  it('gives the Bulk of a batch with its size, as the rules price arrows', async () => {
    expect(rows(await render(FIGHTER_INVENTORY)).at(-3)).toStrictEqual(['Arrows', '× 50', 'Bulk L per 10']);
  });

  it('names an item whose content is gone as such, with no Bulk', async () => {
    expect(rows(await render(FIGHTER_INVENTORY)).at(-2)).toStrictEqual(['An item no loaded content has', '× 1']);
  });

  it('says the size worn and held gear takes while an effect resizes it, and not for the rest', async () => {
    const shown = rows(await render(RESIZED_INVENTORY));
    expect(shown[0]).toContain('Sized Large');
    expect(shown.find(([name]) => name?.endsWith('Longsword') === true)).toContain('Sized Large');
    expect(shown.filter((texts) => texts.includes('Sized Large'))).toHaveLength(4);
    TestBed.resetTestingModule();
    expect(rows(await render(FIGHTER_INVENTORY)).flat()).not.toContain('Sized Large');
  });

  it('shows placeholders while loading, and an empty state with nothing carried', async () => {
    const loading = await render(undefined);
    expect(loading.querySelectorAll('fr-skeleton').length).toBeGreaterThan(0);
    TestBed.resetTestingModule();
    const empty = await render([]);
    expect(empty.textContent).toContain('Nothing carried yet.');
  });
});
