import { describe, expect, it } from 'vitest';

import { renderCell } from '../../testing/render-cell';
import { SpellRankCell } from './spell-rank-cell.component';

async function badge(entity: { rank: number; cantrip: boolean; heightenedTo: number | undefined }): Promise<string> {
  const host = await renderCell(SpellRankCell, { entity });

  return host.querySelector('fr-badge')?.textContent.trim() ?? '';
}

describe(SpellRankCell, () => {
  it('names the rank of a spell', async () => {
    await expect(badge({ rank: 3, cantrip: false, heightenedTo: undefined })).resolves.toBe('3rd rank');
  });

  it('calls a cantrip a cantrip', async () => {
    await expect(badge({ rank: 1, cantrip: true, heightenedTo: undefined })).resolves.toBe('Cantrip');
  });

  it('says the rank a slot heightens a spell to', async () => {
    await expect(badge({ rank: 1, cantrip: false, heightenedTo: 3 })).resolves.toBe('1st rank, heightened to 3rd');
  });
});
