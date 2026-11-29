import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SheetMode } from '@pioneer/character/domain';
import { TablePicker } from '@pioneer/rules/ui';
import type { AttributePickerRow } from '@pioneer/rules/ui';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { pickAncestry, pickRow, rowsShown } from '../../testing/origin-table-testing';
import { PREBUILD_TIMEOUT, prebuildServerStateTesting } from '../../testing/provide-server-state-testing';
import { HUMAN, id, MERISIEL, openSheet, patchedOf, present } from '../../testing/sheet-page-harness';
import { openLevel, openTab, regionsOf, settle, textOf } from '../../testing/sheet-tabs-testing';

describe('CharacterSheetPage', () => {
  // Loads and bundles the packs once, outside every test's timeout.
  beforeAll(async () => {
    await prebuildServerStateTesting();
  }, PREBUILD_TIMEOUT);

  it('marks the performance timeline once the header can show, and once the engine numbers can', async () => {
    performance.clearMarks();

    await openSheet();

    await vi.waitFor(() => {
      expect(performance.getEntriesByName('sheet:header')).toHaveLength(1);
      expect(performance.getEntriesByName('sheet:ready')).toHaveLength(1);
    });
  });

  it('puts each section on its tab, each a region under a level 2 heading', async () => {
    const { root } = await openSheet();

    expect(regionsOf(root)).toStrictEqual([
      ['Identity', true],
      ['Attributes', true],
    ]);
    await openTab(root, 'Encounter', 'Defences');
    expect(regionsOf(root)).toStrictEqual([
      ['Defences', true],
      ['Senses', true],
      ['Strikes', true],
      ['Actions', true],
      ['Familiar', true],
      ['Spellcasting', true],
    ]);
    await openTab(root, 'Exploration', 'Appearance and personality');
    expect(regionsOf(root)).toStrictEqual([
      ['Appearance and personality', true],
      ['Exploration activity', true],
      ['Actions', true],
      ['Deity', true],
      ['Companions', true],
      ['Languages', true],
      ['Inventory', true],
    ]);
    await openTab(root, 'Downtime', 'Rest and preparations');
    expect(regionsOf(root)).toStrictEqual([
      ['Rest and preparations', true],
      ['Actions', true],
      ['Earn Income', true],
      ['Retraining', true],
      ['Downtime', true],
    ]);
  });

  it('lists the levels as tabs, level 0 first, and marks the base character as having choices to make', async () => {
    const { root } = await openSheet();
    const nav = present(root.querySelector('fr-tab-list[aria-label="Levels"]'));
    const links = [...nav.querySelectorAll('a')].map((link) => textOf(link));

    expect(links.map((link) => link.replace(/ To do$/u, ''))).toStrictEqual([
      'Base character',
      ...Array.from({ length: 20 }, (_unused, index) => `Level ${index + 1}`),
    ]);
    expect(links[0]).toBe('Base character To do');
    expect(root.querySelector('fr-tab-list[aria-label="Sheet sections"]')).toBeNull();
  });

  it('shows only the level its tab names, marking the character’s level in text', async () => {
    const { root } = await openSheet();
    await openLevel(root, 1);
    const section = present(root.querySelector('section[aria-labelledby="sheet-level-1"]'));

    await vi.waitFor(() => {
      expect(
        [...section.querySelectorAll('pio-level-timeline-level fr-heading')].map((heading) => textOf(heading)),
      ).toStrictEqual(['Level 1']);
    });
    expect(root.querySelector('section[aria-labelledby="sheet-level-2"]')).toBeNull();
    expect([...section.querySelectorAll('fr-badge')].filter((badge) => textOf(badge) === 'Current level')).toHaveLength(
      1,
    );
  });

  it('shows the modifiers the picks give: the elf’s fixed boosts and flaw, each boost, then the voluntary flaw', async () => {
    const { root } = await openSheet();
    const attributes = present(root.querySelector('section[aria-labelledby="sheet-attributes"]'));

    await vi.waitFor(() => {
      expect(
        [...attributes.querySelectorAll('fr-description-item')].map((item) => [
          item.querySelector('[role="term"]')?.textContent.trim(),
          item.querySelector('[role="definition"]')?.textContent.trim(),
        ]),
      ).toStrictEqual([
        ['Strength', '+0'],
        ['Dexterity', '+2'],
        ['Constitution', '+1'],
        ['Intelligence', '+0'],
        ['Wisdom', '+1'],
        ['Charisma', '+0'],
      ]);
    });
  });

  it('lists the origin boosts still to place on the base character, and leaves the free boosts to their level', async () => {
    const { root } = await openSheet();
    const attributes = present(root.querySelector('section[aria-labelledby="sheet-attributes"]'));

    await vi.waitFor(() => {
      expect(attributes.textContent).toContain('Strength');
    });
    expect(attributes.textContent).not.toContain('Level 1 boost');
  });

  it('edits only the chosen inputs inline on Plan: name, ancestry, heritage, background and class', async () => {
    const { root } = await openSheet();

    const inlineLabels = (): Array<string> =>
      [...root.querySelectorAll('section fr-inline-field')]
        .filter((field) => field.closest('pio-level-timeline') === null)
        .values()
        .filter((field) => field.closest('pio-sheet-rule-limits') === null)
        .map((field) => present(field.querySelector('fr-text')).textContent.trim())
        .toArray();

    await vi.waitFor(() => {
      expect(inlineLabels()).toStrictEqual(['Name', 'Ancestry', 'Heritage', 'Background', 'Class']);
    });
  });

  it('offers a picker on each planned slot of the level timeline', async () => {
    const { root } = await openSheet();
    await openLevel(root, 5);
    // The feat slots render once the feats' content has loaded, which can trail the sheet's first paint.
    await vi.waitFor(() => {
      const labels = [...root.querySelectorAll('pio-level-timeline fr-inline-field')].map((field) =>
        present(field.querySelector('fr-text')).textContent.trim(),
      );

      expect(labels).toContain('Elf feat, level 5');
      expect(labels.filter((label) => label.startsWith('Level 5 boost'))).toHaveLength(4);
    });
    await openLevel(root, 20);
    await vi.waitFor(() => {
      const labels = [...root.querySelectorAll('pio-level-timeline fr-inline-field')].map((field) =>
        present(field.querySelector('fr-text')).textContent.trim(),
      );

      expect(labels).toContain('Level 20 boost 1');
    });
  });

  it('lists the attributes with their modifier now and with the boost for a boost planned from the timeline', async () => {
    const { root } = await openSheet();
    await openLevel(root, 5);

    const rows = await rowsShown<AttributePickerRow, TablePicker<AttributePickerRow>>(root, {
      label: 'Level 5 boost 2',
      type: TablePicker,
    });

    const dexterity = present(rows.find((each) => each.name === 'Dexterity'));
    expect(dexterity.boosted).toBe(dexterity.modifier + 1);
  });

  it('saves a boost planned from the timeline as a pick in its own slot', async () => {
    const { root } = await openSheet();
    await openLevel(root, 5);
    await pickRow(root, { label: 'Level 5 boost 2', type: TablePicker }, 'Dexterity');

    const request = await vi.waitFor(() =>
      TestBed.inject(HttpTestingController).expectOne({ method: 'PATCH', url: `/api/characters/${id}` }),
    );

    expect(request.request.body).toStrictEqual({
      expectedVersion: 1,
      patch: { field: 'selectSlot', slot: 'boost:5:free:1', selection: 'dex' },
    });
  });

  it('saves an ancestry edit as a pick in the ancestry slot', async () => {
    const { root } = await openSheet();
    const field = await pickAncestry(root, 'Human');

    const request = await vi.waitFor(() =>
      TestBed.inject(HttpTestingController).expectOne({ method: 'PATCH', url: `/api/characters/${id}` }),
    );

    expect(request.request.body).toStrictEqual({
      expectedVersion: 1,
      patch: { field: 'selectSlot', slot: 'ancestry', selection: HUMAN },
    });
    request.flush(patchedOf({ ...MERISIEL, version: 2, build: { choices: { ancestry: HUMAN } } }, []));
    await vi.waitFor(async () => {
      await settle();
      expect(field.textContent).toContain('Human');
    });
  });

  it('shows a refused ancestry pick in the field, with the server’s reason', async () => {
    const { root } = await openSheet();
    const field = await pickAncestry(root, 'Human');

    const request = await vi.waitFor(() =>
      TestBed.inject(HttpTestingController).expectOne({ method: 'PATCH', url: `/api/characters/${id}` }),
    );

    request.flush(
      {
        type: 'validation',
        title: 'Validation failed',
        status: 422,
        message: { key: 'problem.validation' },
        issues: [{ path: ['patch', 'selection'], message: { key: 'character.validation.selectionNotOffered' } }],
      },
      { status: 422, statusText: 'Unprocessable Content' },
    );
    await vi.waitFor(async () => {
      await settle();
      expect(field.textContent).toContain('That option is not available for this choice at any level.');
    });
  });

  it('shows the defences the engine derives on Encounter, each list empty until rule elements are in play', async () => {
    const { root } = await openSheet(MERISIEL, { tab: SheetMode.Encounter });
    const defences = present(root.querySelector('section[aria-labelledby="sheet-defences"]'));

    await vi.waitFor(() => {
      expect(
        [...defences.querySelectorAll('h3, fr-empty-state')].map((element) => element.textContent.trim()),
      ).toStrictEqual([
        'Immunities',
        'No immunities.',
        'Weaknesses',
        'No weaknesses.',
        'Resistances',
        'No resistances.',
      ]);
    });
  });
});
