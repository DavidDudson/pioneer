import { SheetMode } from '@pioneer/character/domain';
import { describe, expect, it, vi } from 'vitest';

import { MERISIEL, openerAt } from '../../testing/sheet-page-harness';

const openSheet = openerAt(SheetMode.Exploration, 'inventory');

const ABSENT_ITEM = '0b7c4f5e-8d1a-5c2b-9e3f-4a6b7c8d9e0f';

/** Merisiel carrying one item whose content no loaded pack has, as a file import keeps it. */
const WITH_ABSENT_ITEM = {
  ...MERISIEL,
  inventory: {
    items: [{ id: '7d2e5b1c-9a4f-4e3d-8b6a-1c0f2e3d4a5b', item: ABSENT_ITEM, quantity: 1, carry: { state: 'stowed' } }],
    coins: { pp: 0, gp: 0, sp: 0, cp: 0 },
  },
};

describe('CharacterSheetPage with unloaded content', () => {
  it('lists an inventory item no loaded content has as such, never a blank row', async () => {
    const { root } = await openSheet(WITH_ABSENT_ITEM);

    await vi.waitFor(() => {
      expect(root.textContent).toContain('An item no loaded content has');
    });
  });
});
