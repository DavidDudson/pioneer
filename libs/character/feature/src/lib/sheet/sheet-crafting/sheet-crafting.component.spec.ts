import { beforeAll, describe, expect, it, vi } from 'vitest';

import { openCrafting, settle, SHEET_PACKS } from '../../testing/inventory-sheet-testing';
import { PREBUILD_TIMEOUT, prebuildServerStateTesting } from '../../testing/provide-server-state-testing';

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
