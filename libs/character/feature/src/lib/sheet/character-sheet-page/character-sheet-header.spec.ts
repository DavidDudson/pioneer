import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  ITEM_FIXTURE_FILES,
  ItemFixture,
  itemFixtureId,
  playerCoreClassId,
  playerCoreId,
} from '@pioneer/character/domain/testing';
import { ContentKind } from '@pioneer/rules/sdk';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { pickAncestry } from '../../testing/origin-table-testing';
import { PREBUILD_TIMEOUT, prebuildServerStateTesting } from '../../testing/provide-server-state-testing';
import { HUMAN, id, MERISIEL, NO_TAB, openSheet, patchedOf, present } from '../../testing/sheet-page-harness';
import { openSheetActions, render, textOf } from '../../testing/sheet-tabs-testing';
import { TEST_PACKS } from '../../testing/test-packs';

const SHEET_MODE_URL = `/api/characters/${id}/sheet-mode`;
const CLERIC = playerCoreClassId('cleric');
const DOCTRINE = `${playerCoreId(ContentKind.ClassFeature, 'doctrine')}:0`;
const WARPRIEST = playerCoreId(ContentKind.ClassFeature, 'warpriest');
const LEATHER = '55555555-5555-4555-8555-555555555555';

/** The official packs, with the item fixtures for her armour. */
const HEADER_PACKS = [...TEST_PACKS, ITEM_FIXTURE_FILES];

/** A 1x1 PNG's opening bytes as base64, and the same with a width of two: all the portrait checks read. */
const PNG_HEADER = [
  137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0,
];

const PORTRAIT = btoa(String.fromCodePoint(...PNG_HEADER));

/** A whole 1x1 PNG, which the browser can decode: the header alone is not an image, so the avatar would fall back. */
const DECODABLE_PORTRAIT =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==';

const WIDE_PORTRAIT = btoa(String.fromCodePoint(...PNG_HEADER.with(19, 2)));

/** Chooses a file whose bytes are `base64` in the character block's portrait button. */
async function chooseFile(root: HTMLElement, base64: string): Promise<void> {
  const picker = present(root.querySelector<HTMLInputElement>('pio-sheet-character-block fr-file-button input'));
  const bytes = Uint8Array.from(atob(base64), (char) => char.codePointAt(0) ?? 0);
  Object.defineProperty(picker, 'files', {
    value: [new File([bytes], 'portrait.png', { type: 'image/png' })],
    configurable: true,
  });
  picker.dispatchEvent(new Event('change'));
  await Promise.resolve();
}

/** Merisiel as a warpriest cleric, in worn leather armour. */
const WARPRIEST_MERISIEL = {
  ...MERISIEL,
  build: { choices: { ...MERISIEL.build.choices, class: CLERIC, [DOCTRINE]: WARPRIEST } },
  inventory: {
    items: [{ id: LEATHER, item: itemFixtureId(ItemFixture.LeatherArmor), quantity: 1, carry: { state: 'worn' } }],
    coins: { pp: 0, gp: 0, sp: 0, cp: 0 },
  },
};

/** The slots the server read for her: an elf, a cleric, a warpriest. */
const WARPRIEST_SLOTS = [
  {
    status: 'filled',
    key: 'ancestry',
    subject: { kind: 'root', content: 'ancestry' },
    selection: MERISIEL.build.choices.ancestry,
    selectionName: 'Elf',
  },
  {
    status: 'filled',
    key: 'class',
    subject: { kind: 'root', content: 'class' },
    selection: CLERIC,
    selectionName: 'Cleric',
  },
  {
    status: 'filled',
    key: DOCTRINE,
    subject: { kind: 'choice', entry: playerCoreId(ContentKind.ClassFeature, 'doctrine'), entryName: 'Doctrine' },
    selection: WARPRIEST,
    selectionName: 'Warpriest',
  },
];

describe('CharacterSheetPage header', () => {
  // Loads and bundles the packs once, outside every test's timeout.
  beforeAll(async () => {
    await prebuildServerStateTesting([], HEADER_PACKS);
  }, PREBUILD_TIMEOUT);

  it('names the level, ancestry, class and subclass in the identity line', async () => {
    const { root } = await openSheet(WARPRIEST_MERISIEL, { slots: WARPRIEST_SLOTS, packs: HEADER_PACKS });

    await vi.waitFor(() => {
      expect(root.textContent).toContain('Level 1 Elf Cleric, Warpriest');
    });
  });

  it('shows the name and identity in the character block, under an empty portrait', async () => {
    const { root } = await openSheet(WARPRIEST_MERISIEL, { slots: WARPRIEST_SLOTS, packs: HEADER_PACKS });

    await vi.waitFor(() => {
      const block = present(root.querySelector('pio-sheet-character-block'));
      expect(textOf(block)).toContain('Merisiel');
      expect(textOf(block)).toContain('Level 1 Elf Cleric, Warpriest');
      expect(block.querySelector('fr-avatar')).not.toBeNull();
    });
  });

  it('shows the portrait in the avatar when the character has one', async () => {
    const { root } = await openSheet({ ...MERISIEL, portrait: DECODABLE_PORTRAIT });

    await vi.waitFor(() => {
      const picture = present(root.querySelector('pio-sheet-character-block fr-avatar img'));
      expect(picture.getAttribute('src')).toBe(`data:image/png;base64,${DECODABLE_PORTRAIT}`);
    });
  });

  it('saves a square PNG as the portrait', async () => {
    const { root } = await openSheet();
    await chooseFile(root, PORTRAIT);

    const request = await vi.waitFor(() =>
      TestBed.inject(HttpTestingController).expectOne({ method: 'PATCH', url: `/api/characters/${id}` }),
    );

    expect(request.request.body).toMatchObject({ patch: { field: 'setPortrait', value: PORTRAIT } });
  });

  it('says why a PNG that is not square is not taken, and saves nothing', async () => {
    const { root } = await openSheet();
    await chooseFile(root, WIDE_PORTRAIT);

    await vi.waitFor(() => {
      const alert = present(root.querySelector('pio-sheet-character-block fr-alert'));
      expect(textOf(alert)).toBe('That image is not square. Crop it to a square and try again.');
    });

    TestBed.inject(HttpTestingController).expectNone({ method: 'PATCH', url: `/api/characters/${id}` });
  });

  it('offers to report a bug with this character attached', async () => {
    const { root } = await openSheet(WARPRIEST_MERISIEL, { slots: WARPRIEST_SLOTS, packs: HEADER_PACKS });

    const panel = await openSheetActions(root);
    const link = present(panel.querySelector<HTMLAnchorElement>('pio-sheet-report-bug a'));
    const target = new URL(link.href);
    expect(target.pathname).toBe('/account/report-bug');
    expect(target.searchParams.get('character')).toBe(id);
    expect(target.searchParams.get('name')).toBe(WARPRIEST_MERISIEL.name);
    expect(textOf(link)).toBe('Report a bug');
  });

  it('shows the ranks the class gives, and the armour that sets AC', async () => {
    const { root } = await openSheet(WARPRIEST_MERISIEL, { slots: WARPRIEST_SLOTS, packs: HEADER_PACKS });
    const vitalsNow = (): HTMLElement => present(root.querySelector<HTMLElement>('pio-vitals'));

    await vi.waitFor(() => {
      // The three saves' and the class DC's ranks (Perception is a row of the Skills panel, AC a block of its own), not the empty ones the rows inside the tiles hold for a skill's, nor a tile's with no rank (Speed).
      const tileRanks = [...vitalsNow().querySelectorAll('pio-proficiency-rank')]
        .filter((rank) => rank.closest('summary') === null)
        .filter((rank) => textOf(rank) !== '');

      expect(tileRanks.map((rank) => textOf(rank))).toStrictEqual(['EExpert', 'TTrained', 'EExpert', 'TTrained']);
    });
    // The armour is the note of the rank badge on the Armor Class block. The item fixtures name their entries after their slugs.
    await vi.waitFor(() => {
      const badge = present(root.querySelector('pio-armor-class pio-proficiency-badge button'));
      badge.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    });
    await vi.waitFor(() => {
      const note = document.querySelector('[role="tooltip"]')?.textContent;
      expect(note).toContain('Leather-armor');
      expect(note).not.toContain('Unarmored');
    });
  });

  it('opens Exploration at its own address when no tab is remembered', async () => {
    await openSheet(MERISIEL, { tab: NO_TAB });

    await vi.waitFor(() => {
      TestBed.inject(HttpTestingController).expectOne(SHEET_MODE_URL).flush({});
    });
    await vi.waitFor(() => {
      render();
      expect(TestBed.inject(Router).url).toBe(`/characters/${id}/exploration/roleplay`);
    });
  });

  it('says another version is showing after a conflict, and offers no Retry', async () => {
    const { root } = await openSheet();
    const status = present(root.querySelector('pio-sheet-save-status'));
    await pickAncestry(root, 'Human');
    const http = TestBed.inject(HttpTestingController);

    const request = await vi.waitFor(() => http.expectOne({ method: 'PATCH', url: `/api/characters/${id}` }));
    expect(request.request.body).toMatchObject({ patch: { selection: HUMAN } });
    request.flush(
      { type: 'conflict', title: 'Conflict', status: 409, message: { key: 'problem.versionConflict' } },
      { status: 409, statusText: 'Conflict' },
    );
    // The store reads the other version back before the edit settles.
    await vi.waitFor(() => {
      http
        .expectOne({ method: 'GET', url: `/api/characters/${id}` })
        .flush(patchedOf({ ...MERISIEL, version: 2, name: 'Merisiel Silverleaf' }, []));
    });
    await vi.waitFor(() => {
      render();
      expect(textOf(status)).toBe('Someone else changed this character. Showing their latest version.');
    });
    expect(status.querySelector('button')).toBeNull();
  });
});
