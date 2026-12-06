import { SheetMode } from '@pioneer/character/domain';
import { ContentKind } from '@pioneer/rules/sdk';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { CHARACTER_CONTENT_KINDS } from '../../data/content-registry-query';
import { PREBUILD_TIMEOUT, prebuildServerStateTesting } from '../../testing/provide-server-state-testing';
import { MERISIEL, openSheet } from '../../testing/sheet-page-harness';
import { cutTo } from '../../testing/test-packs';

/** Player Core's character kinds and the effects of Divine Mysteries. */
const PACKS = cutTo([...CHARACTER_CONTENT_KINDS, ContentKind.Action, ContentKind.Effect]);

function sensesOf(root: HTMLElement): string {
  return root.querySelector('pio-sheet-senses-block')?.textContent.replaceAll(/\s+/gu, ' ') ?? '';
}

describe('CharacterSheetPage senses', () => {
  beforeAll(async () => {
    await prebuildServerStateTesting([], PACKS);
  }, PREBUILD_TIMEOUT);

  it('lists the character’s senses in the header', async () => {
    const { root } = await openSheet(MERISIEL, { tab: SheetMode.Encounter, packs: PACKS });

    await vi.waitFor(() => {
      expect(sensesOf(root)).toContain('Low-Light Vision');
    });
  });
});
