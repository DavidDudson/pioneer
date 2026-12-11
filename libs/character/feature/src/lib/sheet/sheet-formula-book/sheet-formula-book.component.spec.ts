import { SheetMode } from '@pioneer/character/domain';
import { ITEM_FIXTURE_FILES, ItemFixture, itemFixtureId, playerCoreClassId } from '@pioneer/character/domain/testing';
import { contentId, EntrySlug, PackId } from '@pioneer/rules/sdk';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { openFormulaBook, settle, SHEET_PACKS } from '../../testing/inventory-sheet-testing';
import type { JsonObject } from '../../testing/json-fixture';
import { PREBUILD_TIMEOUT, prebuildServerStateTesting } from '../../testing/provide-server-state-testing';
import { MERISIEL, openerAt, present } from '../../testing/sheet-page-harness';
import { TEST_PACKS } from '../../testing/test-packs';

const openBook = openerAt(SheetMode.Downtime, 'formula-book');

const CRAFTING = contentId(PackId.parse('core-rules'), EntrySlug.parse('statistic:crafting'));
const START_BOOK = "Add the basic crafter's book";

/** Merisiel as a fighter, with Crafting trained or not, and the formulas `formulas` in her book. */
function crafter(trained: boolean, formulas: ReadonlyArray<JsonObject> = []): JsonObject {
  const picks = { ...MERISIEL.build.choices, class: playerCoreClassId('fighter'), 'boost:1:class:0': 'str' };
  const choices = trained ? { ...picks, 'skill-training:1:0': CRAFTING } : picks;

  return { ...MERISIEL, build: { choices, lores: {}, formulas } };
}

function section(root: HTMLElement): HTMLElement {
  return present(root.querySelector<HTMLElement>('pio-sheet-formula-book'));
}

async function opened(character: JsonObject): Promise<HTMLElement> {
  const { root } = await openBook(character, { packs: [...TEST_PACKS, ITEM_FIXTURE_FILES] });

  return section(root);
}

async function textOf(character: JsonObject): Promise<string> {
  const book = await opened(character);

  return book.textContent;
}

describe('SheetFormulaBook sources', () => {
  it("names where each formula came from: a feat, the basic crafter's book", async () => {
    const formulas = [
      {
        item: itemFixtureId(ItemFixture.Rope),
        source: 'feat',
        feat: itemFixtureId(ItemFixture.Anvil),
        archived: false,
      },
      { item: itemFixtureId(ItemFixture.Backpack), source: 'book', archived: false },
    ];

    const text = await textOf(crafter(true, formulas));

    await vi.waitFor(() => {
      expect(text).toContain('From a feat');
      expect(text).toContain("Basic crafter's book");
    });
  });

  it("offers the basic crafter's book to a character trained in Crafting", async () => {
    const book = await opened(crafter(true));

    await vi.waitFor(() => {
      expect(book.textContent).toContain(START_BOOK);
    });
  });

  it("holds back the basic crafter's book from a character untrained in Crafting", async () => {
    await expect(textOf(crafter(false))).resolves.not.toContain(START_BOOK);
  });
});

describe('SheetFormulaBook', () => {
  beforeAll(async () => {
    await prebuildServerStateTesting(SHEET_PACKS);
  }, PREBUILD_TIMEOUT);

  it('is a section of the Downtime tab, with its explanation and an empty book', async () => {
    const book = await openFormulaBook();

    await vi.waitFor(async () => {
      await settle();
      expect(book.textContent).toContain('Formulas let the character craft an item');
      expect(book.textContent).toContain('No formulas yet');
    });
  });
});
