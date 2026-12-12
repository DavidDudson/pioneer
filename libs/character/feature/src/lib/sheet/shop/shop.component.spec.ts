import type { TestRequest } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ItemFixture, itemFixtureId, KitFixture, kitFixtureId } from '@pioneer/character/domain/testing';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import {
  button,
  openShop,
  patchSent,
  present,
  settle,
  SHEET_PACKS,
  VALEROS,
} from '../../testing/inventory-sheet-testing';
import { PREBUILD_TIMEOUT, prebuildServerStateTesting } from '../../testing/provide-server-state-testing';

/** The names the shop lists in `scope`, in order; a row still loading has none. */
const listed = (scope: Element): Array<string> =>
  [...scope.querySelectorAll('pio-shop-offers fr-list-item')].flatMap((item) => {
    const name = item.querySelector('fr-text');

    return name === null ? [] : [name.textContent.trim()];
  });

/** The items the shop lists, in order, leaving out its kits. */
const offered = (shop: HTMLElement): Array<string> =>
  listed(shop).filter((name) => !listed(present(shop.querySelector('pio-shop-kits'))).includes(name));

/** The shop's kits section, once its kits have loaded. */
async function kitsOf(shop: HTMLElement): Promise<HTMLElement> {
  await vi.waitFor(async () => {
    await settle();
    const kits = present(shop.querySelector('pio-shop-kits'));
    expect(listed(kits)).not.toHaveLength(0);
  });

  return present(shop.querySelector<HTMLElement>('pio-shop-kits'));
}

/** Picks the kit `name` and returns its order form. */
async function pickKit(shop: HTMLElement, name: string): Promise<HTMLElement> {
  const kits = await kitsOf(shop);
  present(kits.querySelector<HTMLElement>(`button[aria-label="Pick ${name}"]`)).click();
  await settle();

  return present(kits.querySelector<HTMLElement>('pio-shop-kit-order'));
}

/** Types `text` into the shop's search and waits for the list to follow it. */
async function search(shop: HTMLElement, text: string): Promise<void> {
  const box = present(shop.querySelector<HTMLInputElement>('fr-search-input input'));
  box.value = text;
  box.dispatchEvent(new Event('input'));
  await vi.waitFor(async () => {
    await settle();
    expect(offered(shop).every((name) => name.toLowerCase().includes(text))).toBe(true);
  });
}

/** The cross of the chip on the property `property`, inside the facet bar. */
const removeChip = (shop: HTMLElement, property: string): HTMLElement =>
  present(shop.querySelector<HTMLElement>(`pio-facet-bar button[aria-label^="Remove filter: ${property}"]`));

/** Picks the offer `name` and returns its order form. */
async function pickOffer(shop: HTMLElement, name: string): Promise<HTMLElement> {
  present(shop.querySelector<HTMLElement>(`button[aria-label="Pick ${name}"]`)).click();
  await settle();

  return present(shop.querySelector<HTMLElement>('pio-shop-order'));
}

/** The bill's rows, each its term and value. */
const bill = (order: HTMLElement): Array<string> =>
  [...order.querySelectorAll('pio-shop-bill fr-description-item')].map((item) => {
    const value = present(item.querySelector('fr-text')).textContent.trim();

    return `${item.textContent.replace(value, '').trim()}: ${value}`;
  });

/** Answers a patch the way the server does when it saves: the character one version on. */
function flushSaved(request: TestRequest): void {
  request.flush({ character: { ...VALEROS, version: 4 }, slots: [], cleared: [], languages: { known: [], open: 0 } });
}

/** Answers a patch the way the server does when it refuses `key` at `path`. */
function flushRefused(request: TestRequest, path: string, key: string): void {
  request.flush(
    {
      type: 'validation',
      title: 'Validation failed',
      status: 422,
      message: { key: 'problem.validation' },
      issues: [{ path: ['patch', path], message: { key } }],
    },
    { status: 422, statusText: 'Unprocessable Content' },
  );
}

/** Waits until `scope`'s `selector` shows `text`. */
const toShow = async (scope: HTMLElement, selector: string, text: string): Promise<string> => {
  await vi.waitFor(async () => {
    await settle();
    expect(present(scope.querySelector(selector)).textContent).toContain(text);
  });

  return present(scope.querySelector(selector)).textContent;
};

/** Waits until `element` shows `text`. */
const textShows = async (element: HTMLElement, text: string): Promise<string> => {
  await vi.waitFor(async () => {
    await settle();
    expect(element.textContent).toContain(text);
  });

  return element.textContent;
};

/** Expects Buy off, for `reason`, while Add without paying stays on. */
function expectBuyBlocked(order: HTMLElement, reason: string): void {
  const buy = button(order, 'Buy');
  expect(buy.hasAttribute('disabled')).toBe(true);
  const reasonId = present(buy.getAttribute('aria-describedby'));
  expect(present(order.querySelector(`#${reasonId}`)).textContent).toContain(reason);
  expect(button(order, 'Add without paying').hasAttribute('disabled')).toBe(false);
}

describe('Shop', () => {
  // Loads and bundles the packs once, outside every test's timeout.
  beforeAll(async () => {
    await prebuildServerStateTesting(SHEET_PACKS);
  }, PREBUILD_TIMEOUT);

  it('opens on Available to you, hiding items above the character’s level until everything is shown', async () => {
    const shop = await openShop();
    expect(shop.textContent).toContain('Available to you: level 1 or lower');
    expect(offered(shop)).toContain('Rope');
    expect(offered(shop)).not.toContain('Flame-tongue');
    button(shop, 'Show everything').click();
    await vi.waitFor(async () => {
      await settle();
      expect(offered(shop)).toContain('Flame-tongue');
    });
    expect(shop.textContent).not.toContain('Available to you');
  });

  it('adds a picked item without paying as giftItem, loose, and shows it was added', async () => {
    const shop = await openShop();
    present(shop.querySelector<HTMLElement>('button[aria-label="Pick Diamond"]')).click();
    await settle();
    const order = present(shop.querySelector<HTMLElement>('pio-shop-order'));
    expect(order.textContent).toContain('Diamond');
    button(order, 'Add without paying').click();
    const request = await patchSent();
    expect(request.request.body).toStrictEqual({
      expectedVersion: 3,
      patch: { field: 'giftItem', item: itemFixtureId(ItemFixture.Diamond), quantity: 1 },
    });
    flushSaved(request);
    await expect(toShow(shop, 'pio-shop-order', 'Added')).resolves.toContain('Added');
  });

  it('shows the cost against the character’s coins, and buys a picked item as buyItem', async () => {
    const shop = await openShop();
    const order = await pickOffer(shop, 'Longsword');
    expect(bill(order)).toStrictEqual(['Cost: 1 gp', 'Your coins: 15 gp']);
    button(order, 'Buy').click();
    const request = await patchSent();
    expect(request.request.body).toStrictEqual({
      expectedVersion: 3,
      patch: { field: 'buyItem', item: itemFixtureId(ItemFixture.Longsword), quantity: 1 },
    });
    flushSaved(request);
    await expect(toShow(shop, 'pio-shop-order', 'Bought')).resolves.toContain('Bought');
  });

  it('disables Buy, with the reason, when the coins do not cover the quantity', async () => {
    const shop = await openShop();
    const order = await pickOffer(shop, 'Longsword');
    const quantity = present(order.querySelector<HTMLInputElement>('fr-number-input input'));
    quantity.value = '16';
    quantity.dispatchEvent(new Event('input'));
    await settle();
    expect(bill(order)).toStrictEqual(['Cost: 16 gp', 'Your coins: 15 gp']);
    expectBuyBlocked(order, "Your coins don't cover the cost.");
  });

  it('shows the server’s reason under Buy when it refuses the purchase', async () => {
    const shop = await openShop();
    const order = await pickOffer(shop, 'Longsword');
    button(order, 'Buy').click();
    const request = await patchSent();
    flushRefused(request, 'quantity', 'character.validation.cannotAfford');
    await expect(textShows(order, "This character can't afford that")).resolves.toContain(
      "This character can't afford that",
    );
  });

  it('drops the picked item’s form once the list no longer offers it', async () => {
    const shop = await openShop();
    present(shop.querySelector<HTMLElement>('button[aria-label="Pick Diamond"]')).click();
    await settle();
    expect(shop.querySelector('pio-shop-order')).not.toBeNull();
    await search(shop, 'rop');
    expect(shop.querySelector('pio-shop-order')).toBeNull();
  });

  it('keeps the filters in the URL, and takes them out of it once no chip is left', async () => {
    const shop = await openShop('?f=item-kind:armor');
    const router = TestBed.inject(Router);
    expect(offered(shop)).toStrictEqual(['Hide-armor', 'Leather-armor', 'Rune-armor']);
    removeChip(shop, 'Item type').click();
    await vi.waitFor(async () => {
      await settle();
      expect(router.url).not.toContain('item-kind');
    });
    expect(offered(shop)).toContain('Rope');
  });

  it('opens with the filters a link carries, in place of the preset', async () => {
    const shop = await openShop('?f=item-kind:shield');
    expect(offered(shop)).toStrictEqual(['Steel-shield']);
    expect(shop.textContent).not.toContain('Available to you');
  });

  it('lists the kits apart from the items, by name with their price', async () => {
    const shop = await openShop();
    const kits = await kitsOf(shop);
    expect(listed(kits)).toStrictEqual(['Explorer', 'Keepsake', 'Smithy']);
    expect(kits.textContent).toContain('2 gp');
    expect(offered(shop)).not.toContain('Explorer');
  });

  it('shows what a picked kit holds and its price', async () => {
    const shop = await openShop();
    const order = await pickKit(shop, 'Explorer');
    const contents = [...order.querySelectorAll('pio-kit-contents fr-text')].map((text) => text.textContent.trim());
    expect(contents).toStrictEqual(['Backpack', 'Rope', '10 × Arrows', 'Longsword']);
    expect(bill(order)).toStrictEqual(['Cost: 2 gp', 'Your coins: 15 gp']);
  });

  it.each([
    { action: 'Add without paying', field: 'giftKit', done: 'Added' },
    { action: 'Buy', field: 'buyKit', done: 'Bought' },
  ])('sends a picked kit as $field with $action', async ({ action, field, done }) => {
    const shop = await openShop();
    const order = await pickKit(shop, 'Explorer');
    button(order, action).click();
    const request = await patchSent();
    expect(request.request.body).toStrictEqual({
      expectedVersion: 3,
      patch: { field, kit: kitFixtureId(KitFixture.Explorer) },
    });
    flushSaved(request);
    await expect(toShow(shop, 'pio-shop-kit-order', done)).resolves.toContain(done);
  });

  it('shows the server’s reason under Buy when it refuses the kit', async () => {
    const shop = await openShop();
    const order = await pickKit(shop, 'Explorer');
    button(order, 'Buy').click();
    const request = await patchSent();
    flushRefused(request, 'kit', 'character.validation.cannotAffordKit');
    await expect(textShows(order, "This character can't afford that kit")).resolves.toContain(
      "This character can't afford that kit",
    );
  });

  it('disables Buy for a kit the coins do not cover, saying it can only be added without paying', async () => {
    const shop = await openShop();
    const order = await pickKit(shop, 'Smithy');
    expect(bill(order)).toStrictEqual(['Cost: 20 gp', 'Your coins: 15 gp']);
    expectBuyBlocked(order, "Your coins don't cover the kit's price.");
  });

  it('narrows the list by name', async () => {
    const shop = await openShop();
    await search(shop, 'rop');
    expect(offered(shop)).toStrictEqual(['Rope']);
  });
});
