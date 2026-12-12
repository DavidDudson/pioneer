import { HttpTestingController } from '@angular/common/http/testing';
import type { TestRequest } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CharacterId, CORE_RULE_LIMITS } from '@pioneer/character/domain';
import { ITEM_FIXTURE_FILES, ItemFixture, itemFixtureId, KIT_FIXTURE_FILES } from '@pioneer/character/domain/testing';
import { frontierMessages } from '@pioneer/frontier';
import { Picker } from '@pioneer/frontier/data';
import { contentId, EntrySlug, PackId } from '@pioneer/rules/sdk';
import { provideI18n } from '@pioneer/shared/web';
import { expect, onTestFinished, vi } from 'vitest';

import type { JsonObject } from './json-fixture';
import { prebuildServerStateTesting, provideServerStateTesting } from './provide-server-state-testing';
import { answerCompanionsRead } from './rule-limit-reads-testing';
import { ruleLimitSettingsOf } from './rule-limit-settings-testing';
import { answerItemApprovalsRead, answerSheetBundle } from './sheet-page-harness';
import { NO_CHARACTER_PACKS, NO_VARIANT_RULES, playOf } from './sheet-reads-testing';
import { SHEET_TEST_ROUTES } from './sheet-routes-testing';

export const id = CharacterId.parse('0d9f7c1e-3b7a-4c55-9d1f-2a8f2b9c6e10');
const BACKPACK = '11111111-1111-4111-8111-111111111111';
export const ROPE = '33333333-3333-4333-8333-333333333333';
export const SWORD = '44444444-4444-4444-8444-444444444444';
export const CLOAK = '77777777-7777-4777-8777-777777777777';
export const LISTBOX_PX = 400;
export const OPTION_PX = 44;

/** Valeros with a worn backpack holding his climbing rope, a longsword in hand, an invested cloak, and some gold. */
export const VALEROS = {
  id,
  version: 3,
  ownerId: '8f6d2c1a-0b3e-4f5a-9c7d-1e2f3a4b5c6d',
  name: 'Valeros',
  level: 1,
  build: { choices: { ancestry: contentId(PackId.parse('player-core'), EntrySlug.parse('ancestry:human')) } },
  inventory: {
    items: [
      { id: BACKPACK, item: itemFixtureId(ItemFixture.Backpack), quantity: 1, carry: { state: 'worn' } },
      { id: ROPE, item: itemFixtureId(ItemFixture.Rope), quantity: 2, container: BACKPACK, name: 'Climbing rope' },
      { id: SWORD, item: itemFixtureId(ItemFixture.Longsword), quantity: 1, carry: { state: 'held', hands: 1 } },
      { id: CLOAK, item: itemFixtureId(ItemFixture.Cloak), quantity: 1, carry: { state: 'worn' }, invested: true },
    ],
    coins: { pp: 0, gp: 15, sp: 0, cp: 0 },
    ledger: [
      { reason: 'opening', change: { pp: 0, gp: 20, sp: 0, cp: 0 } },
      { reason: 'purchase', change: { pp: 0, gp: -5, sp: 0, cp: 0 }, at: '2026-10-07T09:30:00.000Z' },
    ],
  },
  createdAt: '2026-10-07T10:00:00.000Z',
  updatedAt: '2026-10-07T10:00:00.000Z',
};

export function present<TValue>(value: TValue | null | undefined): TValue {
  if (value === null || value === undefined) {
    throw new Error('Expected element to be rendered');
  }

  return value;
}

export async function settle(): Promise<void> {
  await TestBed.inject(ApplicationRef).whenStable();
}

/** The packs the sheet loads in these tests: the item fixtures and kits of them. */
export const SHEET_PACKS = [ITEM_FIXTURE_FILES, KIT_FIXTURE_FILES];

/** The sheet the spec opened last, so a pick can reach its pickers. */
let opened: RouterTestingHarness | undefined = undefined;

/** What the sheet reads once it opens beyond its character. */
interface SheetReads {
  /** The rule-breaking items the campaign approved; none when omitted. */
  readonly approvals?: JsonObject | undefined;
  /** Whether the tab reads the rule limits; the Downtime tab does not. */
  readonly limits?: boolean;
  /** The variant rules the character has enabled; none when omitted. */
  readonly variantRules?: JsonObject;
}

/** Answers the sheet's read of Valeros with the bundle, nothing changed, and of the approvals unless `limits` is off (a tab without the table rules never asks). */
async function answerServerState(
  character: JsonObject,
  { approvals, limits = true, variantRules = NO_VARIANT_RULES }: SheetReads,
): Promise<void> {
  await answerSheetBundle({
    sheet: { character, slots: [], languages: { known: [], open: 0 } },
    ruleLimits: CORE_RULE_LIMITS,
    play: playOf(0, 0),
    featDisplay: { showGrantOnly: [] },
    ruleLimitSettings: ruleLimitSettingsOf(),
    unenabled: { variantRules: [], packs: [], items: [] },
    packs: NO_CHARACTER_PACKS,
    variantRules,
  });

  if (limits) {
    await answerItemApprovalsRead(approvals);
  }

  // The content registry reads the companions on every sheet.
  await answerCompanionsRead();
}

/** Opens Valeros's sheet at `url` with the item fixtures and kits loaded, once his character has loaded. */
async function openSheet(url: string, character: JsonObject, reads: SheetReads = {}): Promise<HTMLElement> {
  await prebuildServerStateTesting(SHEET_PACKS);
  TestBed.configureTestingModule({
    providers: [
      provideRouter([{ path: 'characters', children: SHEET_TEST_ROUTES }], withComponentInputBinding()),
      ...provideServerStateTesting(SHEET_PACKS),
      provideI18n({ en: async () => frontierMessages }),
    ],
  });
  const harness = await RouterTestingHarness.create(url);
  opened = harness;
  const host: unknown = harness.fixture.nativeElement;

  if (!(host instanceof HTMLElement)) {
    throw new TypeError('The sheet did not render');
  }

  document.body.append(host);
  onTestFinished(() => {
    host.remove();
  });
  await answerServerState(character, reads);

  return present(harness.routeNativeElement);
}

/** Opens the sheet of `character` (Valeros unless given) with the item fixtures loaded and waits for the inventory to list their items, `rows` of them. */
export async function openInventory(
  character: JsonObject = VALEROS,
  rows: number = VALEROS.inventory.items.length,
  approvals?: JsonObject,
): Promise<HTMLElement> {
  return openInventoryReading(character, rows, { approvals });
}

/** Opens Valeros's inventory with `variantRules` enabled for him. */
export async function openInventoryUnder(variantRules: JsonObject): Promise<HTMLElement> {
  return openInventoryReading(VALEROS, VALEROS.inventory.items.length, { variantRules });
}

async function openInventoryReading(character: JsonObject, rows: number, reads: SheetReads): Promise<HTMLElement> {
  const sheet = await openSheet(`/characters/${id}/exploration/inventory`, character, reads);
  const section = present(sheet.querySelector<HTMLElement>('pio-inventory-section'));
  await vi.waitFor(async () => {
    await settle();
    expect(section.querySelectorAll('pio-inventory-row')).toHaveLength(rows);
  });

  return section;
}

export function button(within: Element, label: string): HTMLElement {
  return present([...within.querySelectorAll<HTMLElement>('button')].find((each) => each.textContent.includes(label)));
}

/** The inline field whose label starts with `label`. */
export function field(within: Element, label: string): HTMLElement {
  return present(
    [...within.querySelectorAll<HTMLElement>('fr-inline-field')].find(
      (each) => each.querySelector('label')?.textContent.trim().startsWith(label) === true,
    ),
  );
}

/** The item row whose name starts with `name`. */
export function row(section: HTMLElement, name: string): HTMLElement {
  return present(
    [...section.querySelectorAll<HTMLElement>('pio-inventory-row')].find(
      (each) => each.querySelector('fr-text')?.textContent.trim().startsWith(name) === true,
    ),
  );
}

/** Opens `target`'s editor, types `text` and presses Enter, which saves at once. */
export async function typeInto(target: HTMLElement, text: string): Promise<void> {
  present(target.querySelector<HTMLElement>('button')).click();
  await settle();
  const input = present(target.querySelector<HTMLInputElement>('input'));
  input.value = text;
  input.dispatchEvent(new Event('input'));
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  await settle();
}

/** Opens the inline editor in `target` and returns the picker it shows. */
async function openPicker(target: HTMLElement): Promise<Picker<string, object>> {
  present(target.querySelector<HTMLElement>('button')).click();
  await settle();

  return vi.waitFor(() => {
    const found = present(opened)
      .fixture.debugElement.queryAll(By.directive(Picker))
      .find((each) => each.nativeElement instanceof Node && target.contains(each.nativeElement));

    return present(found).injector.get<Picker<string, object>>(Picker);
  });
}

/** Opens the inline picker in `target` and names the rows it offers, in order. */
export async function rowLabels(target: HTMLElement): Promise<ReadonlyArray<string>> {
  const picker = await openPicker(target);

  return vi.waitFor(() => {
    const labels = picker.rows().map((each) => picker.rowLabel()(each));
    expect(labels.length).toBeGreaterThan(0);

    return labels;
  });
}

/**
 * Opens the inline picker in `target` and picks the row named `label`, as a press on its row does. The table renders
 * no rows in the page harness (#734), so the pick is made on the picker itself: its own specs press the rows.
 */
export async function pickRow(target: HTMLElement, label: string): Promise<void> {
  const picker = await openPicker(target);
  const choice = present(picker.rows().find((each) => picker.rowLabel()(each) === label));
  picker.value.set(picker.rowValue()(choice));
  picker.committed.emit();
  await settle();
}

export async function patchSent(): Promise<TestRequest> {
  return vi.waitFor(() =>
    TestBed.inject(HttpTestingController).expectOne({ method: 'PATCH', url: `/api/characters/${id}` }),
  );
}

/** Opens Valeros's sheet, with `query` in the URL when given, and waits for the shop to list what it offers. */
export async function openShop(query = ''): Promise<HTMLElement> {
  const sheet = await openSheet(`/characters/${id}/downtime/downtime${query}`, VALEROS, { limits: false });
  const shop = present(sheet.querySelector<HTMLElement>('pio-shop'));
  await vi.waitFor(async () => {
    await settle();
    expect(shop.querySelectorAll('pio-shop-offers fr-toggle-button').length).toBeGreaterThan(0);
  });

  return shop;
}

/** Opens Valeros's Earn Income section on the Downtime tab. */
export async function openIncome(): Promise<HTMLElement> {
  const sheet = await openSheet(`/characters/${id}/downtime/income`, VALEROS, { limits: false });

  return present(sheet.querySelector<HTMLElement>('pio-sheet-earn-income'));
}

/** Opens Valeros's Retraining section on the Downtime tab. */
export async function openRetraining(): Promise<HTMLElement> {
  const sheet = await openSheet(`/characters/${id}/downtime/retraining`, VALEROS, { limits: false });

  return present(sheet.querySelector<HTMLElement>('pio-sheet-retraining'));
}

/** Opens Valeros's Formula book section on the Downtime tab. */
export async function openFormulaBook(): Promise<HTMLElement> {
  const sheet = await openSheet(`/characters/${id}/downtime/formula-book`, VALEROS, { limits: false });

  return present(sheet.querySelector<HTMLElement>('pio-sheet-formula-book'));
}

/** Opens Valeros's Crafting section on the Downtime tab. */
export async function openCrafting(): Promise<HTMLElement> {
  const sheet = await openSheet(`/characters/${id}/downtime/crafting`, VALEROS, { limits: false });

  return present(sheet.querySelector<HTMLElement>('pio-sheet-crafting'));
}
