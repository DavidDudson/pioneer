import { SheetMode } from '@pioneer/character/domain';
import { ITEM_FIXTURE_FILES, ItemFixture, itemFixtureId, playerCoreClassId } from '@pioneer/character/domain/testing';
import { contentId, EntrySlug, PackId } from '@pioneer/rules/sdk';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { openCrafting, settle, SHEET_PACKS } from '../../testing/inventory-sheet-testing';
import type { JsonObject } from '../../testing/json-fixture';
import { pickLoadedRow } from '../../testing/option-picker-testing';
import { PREBUILD_TIMEOUT, prebuildServerStateTesting } from '../../testing/provide-server-state-testing';
import { MERISIEL, openerAt, present } from '../../testing/sheet-page-harness';
import { TEST_PACKS } from '../../testing/test-packs';

const openBatchCrafting = openerAt(SheetMode.Downtime, 'crafting');

const CRAFTING = contentId(PackId.parse('core-rules'), EntrySlug.parse('statistic:crafting'));
const ARROWS = itemFixtureId(ItemFixture.Arrows);
const LONGSWORD = itemFixtureId(ItemFixture.Longsword);

/** Merisiel as a fighter trained in Crafting, with a formula for arrows (sold in tens) and for a longsword (sold singly). */
function crafter(): JsonObject {
  const choices = {
    ...MERISIEL.build.choices,
    class: playerCoreClassId('fighter'),
    'boost:1:class:0': 'str',
    'skill-training:1:0': CRAFTING,
  };

  const formulas = [ARROWS, LONGSWORD].map((item) => ({ item, source: 'manual', archived: false }));

  return { ...MERISIEL, build: { choices, lores: {}, formulas } };
}

/** The Crafting section once the item named `name` is picked. */
async function withPicked(name: string): Promise<HTMLElement> {
  const { harness, root } = await openBatchCrafting(crafter(), { packs: [...TEST_PACKS, ITEM_FIXTURE_FILES] });
  const section = present(root.querySelector<HTMLElement>('pio-sheet-crafting'));

  await pickLoadedRow(harness, section, { matches: (label) => label.includes(name) });

  return section;
}

describe('SheetCrafting batches', () => {
  it('asks for a quantity of an item sold in batches, a batch to start, and prices the materials for it', async () => {
    const section = await withPicked('Arrows');

    await vi.waitFor(() => {
      expect(section.textContent).toContain('Quantity');
      expect(section.textContent).toContain('Made in batches of 10.');
      expect(section.textContent).toContain('cost 5 cp');
    });
  });

  it('asks for no quantity of an item sold singly', async () => {
    const section = await withPicked('Longsword');

    await vi.waitFor(() => {
      expect(section.textContent).toContain('Raw materials for this item');
    });

    expect(section.textContent).not.toContain('Made in batches');
  });
});

describe('SheetCrafting', () => {
  beforeAll(async () => {
    await prebuildServerStateTesting(SHEET_PACKS);
  }, PREBUILD_TIMEOUT);

  it('is a section of the Downtime tab, with its explanation and no formulas to craft from', async () => {
    const crafting = await openCrafting();

    await vi.waitFor(async () => {
      await settle();
      expect(crafting.textContent).toContain('Crafting turns a formula');
      expect(crafting.textContent).toContain('No formulas to craft from');
    });
  });
});
