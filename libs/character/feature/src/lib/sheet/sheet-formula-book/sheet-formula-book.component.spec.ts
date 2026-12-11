import { beforeAll, describe, expect, it, vi } from 'vitest';

import { openFormulaBook, settle, SHEET_PACKS } from '../../testing/inventory-sheet-testing';
import { PREBUILD_TIMEOUT, prebuildServerStateTesting } from '../../testing/provide-server-state-testing';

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
