import { SheetMode } from '@pioneer/character/domain';
import { playerCoreClassId } from '@pioneer/character/domain/testing';
import { contentId, EntrySlug, PackId } from '@pioneer/rules/sdk';
import { describe, expect, it, vi } from 'vitest';

import type { JsonObject } from '../../../testing/json-fixture';
import { MERISIEL, openerAt, present } from '../../../testing/sheet-page-harness';

const openCrafting = openerAt(SheetMode.Downtime, 'crafting');

const CRAFTING = contentId(PackId.parse('core-rules'), EntrySlug.parse('statistic:crafting'));
const ITEM = contentId(PackId.parse('core-rules'), EntrySlug.parse('weapon:longsword'));
const SETUP_DAYS = 4;

/** Merisiel as a fighter with Crafting trained or not, and a crafting project whose setup is worked. */
function crafter(trained: boolean): JsonObject {
  const picks = { ...MERISIEL.build.choices, class: playerCoreClassId('fighter'), 'boost:1:class:0': 'str' };
  const choices = trained ? { ...picks, 'skill-training:1:0': CRAFTING } : picks;
  const crafting = { item: ITEM, level: 1, price: 100, materials: 50, daysDone: SETUP_DAYS };

  return { ...MERISIEL, build: { choices, lores: {}, crafting } };
}

function section(root: HTMLElement): HTMLElement {
  return present(root.querySelector<HTMLElement>('pio-sheet-crafting-check'));
}

function button(root: HTMLElement, name: string): HTMLButtonElement {
  const found = [...section(root).querySelectorAll('button')].find((candidate) => candidate.textContent.includes(name));

  return present(found);
}

describe('SheetCraftingCheck', () => {
  it('shows the DC of the item level and rolls the derived Crafting skill into the result', async () => {
    const { root } = await openCrafting(crafter(true));

    await vi.waitFor(() => {
      expect(section(root).textContent).toContain('The DC for this item is 15.');
    });

    button(root, 'Roll Crafting').click();

    await vi.waitFor(() => {
      expect(section(root).textContent).toMatch(/The item is (?:not )?made/u);
    });
  });

  it('asks to train Crafting first, and offers no roll, when the skill is untrained', async () => {
    const { root } = await openCrafting(crafter(false));

    await vi.waitFor(() => {
      expect(section(root).textContent).toContain('Crafting needs a skill you are trained in.');
    });

    expect(button(root, 'Roll Crafting').disabled).toBe(true);
  });
});
