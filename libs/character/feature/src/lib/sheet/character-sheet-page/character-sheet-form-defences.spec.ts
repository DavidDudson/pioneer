import { SheetMode } from '@pioneer/character/domain';
import { ContentKind } from '@pioneer/rules/sdk';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { CHARACTER_CONTENT_KINDS } from '../../data/content-registry-query';
import { PREBUILD_TIMEOUT, prebuildServerStateTesting } from '../../testing/provide-server-state-testing';
import { MERISIEL, openSheet } from '../../testing/sheet-page-harness';
import { cutTo } from '../../testing/test-packs';

/** Player Core's character kinds and the effects of Divine Mysteries. */
const PACKS = cutTo([...CHARACTER_CONTENT_KINDS, ContentKind.Action, ContentKind.Effect]);

const PLANT_FORM = '364d6d32-3a80-511d-95b1-952f32748076';
const FIRST = '00000000-0000-4000-8000-000000000001';

const flytrap = {
  revision: 1,
  play: {
    hp: { damage: 0, temp: 0 },
    effects: [{ id: FIRST, effect: PLANT_FORM, source: { kind: 'self' }, form: 'plant-form:flytrap', rank: 6 }],
  },
};

/** The icon buttons the Armor Class block shows for the defences in play, by their labels. */
function defenceIcons(root: HTMLElement): Array<string> {
  return [...root.querySelectorAll('pio-sheet-armor-class pio-defence-icons button')].map(
    (button) => button.getAttribute('aria-label') ?? '',
  );
}

describe('CharacterSheetPage form defences', () => {
  beforeAll(async () => {
    await prebuildServerStateTesting([], PACKS);
  }, PREBUILD_TIMEOUT);

  it('shows an icon for the resistances a battle form gives', async () => {
    const { root } = await openSheet(MERISIEL, { tab: SheetMode.Encounter, play: flytrap, packs: PACKS });

    await vi.waitFor(() => {
      expect(defenceIcons(root)).toContain('Resistances');
    });
  });

  it('shows no resistances icon while no form is in play', async () => {
    const { root } = await openSheet(MERISIEL, { tab: SheetMode.Encounter, packs: PACKS });

    await vi.waitFor(() => {
      expect(root.querySelector('pio-sheet-armor-class pio-armor-class')).not.toBeNull();
    });
    expect(defenceIcons(root)).not.toContain('Resistances');
  });
});
