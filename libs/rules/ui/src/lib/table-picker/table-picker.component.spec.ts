import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import type { ComponentInputs } from '@pioneer/frontier';
import { Attribute, Proficiency, Rarity } from '@pioneer/rules/sdk';
import type { MessageParams } from '@pioneer/shared/kernel';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { DeityPickerRow } from '../deity-picker/deity-picker-row';
import { DEITY_PICKER_COLUMNS, DEITY_PROPERTIES } from '../properties/deity-properties';
import {
  LANGUAGE_PICKER_COLUMNS,
  LANGUAGE_PROPERTIES,
  SKILL_PICKER_COLUMNS,
  SKILL_PROPERTIES,
} from '../properties/slot-properties';
import { typedLoreRow } from '../slot-picker/skill-lore-row';
import type { LanguagePickerRow, SkillPickerRow } from '../slot-picker/slot-picker-row';
import { deityRow } from '../testing/deity-picker-fixtures';
import {
  headers,
  nameCellAt,
  nameCells,
  press,
  render,
  rowLabels,
  rowText,
  search,
  settle,
  sortButton,
  stubLayout,
} from '../testing/origin-picker-testing';
import type { Rendered } from '../testing/origin-picker-testing';
import { languageRow, skillRow } from '../testing/slot-picker-fixtures';
import { TablePicker } from './table-picker.component';

const RANK_HEADER = 2;
const MODIFIER_HEADER = 3;
const SEARCH_DELAY = 500;

const ARCANA = skillRow({ id: 'arcana', name: 'Arcana' });

const ATHLETICS = skillRow({
  id: 'athletics',
  name: 'Athletics',
  attribute: Attribute.Strength,
  rank: Proficiency.Expert,
  modifier: -1,
});

const LOCKED = skillRow({ id: 'stealth', name: 'Stealth', disabledReason: 'Trained already' });
const LORE = skillRow({ id: 'scribing-lore', name: 'Scribing Lore' });

type SkillTable = TablePicker<SkillPickerRow>;

/** A skill table with `inputs` over the skill properties. */
async function renderSkills(inputs: ComponentInputs<SkillTable>): Promise<Rendered<SkillTable>> {
  return render<SkillTable>(TablePicker, {
    properties: SKILL_PROPERTIES,
    columns: SKILL_PICKER_COLUMNS,
    ...inputs,
  });
}

/** Reads a message key in the language the table is rendered in. */
const say = (key: string, params?: MessageParams): string => TestBed.inject(TranslocoService).translate(key, params);

/** A skill table that allows Lores, with `text` typed in its search box. */
async function typed(text: string, allowLore = true): Promise<Rendered<SkillTable>> {
  vi.useFakeTimers();
  const rows = [ARCANA, LORE];

  const rendered = await renderSkills({
    rows,
    typedRow: allowLore ? (query: string): SkillPickerRow | undefined => typedLoreRow(query, rows, say) : undefined,
  });

  search(rendered, text);
  await vi.advanceTimersByTimeAsync(SEARCH_DELAY);
  await settle(rendered.fixture);

  return rendered;
}

describe(TablePicker, () => {
  beforeEach(() => {
    stubLayout();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('has a column for each property it is asked to show, in order', async () => {
    const { host } = await renderSkills({ rows: [ARCANA, ATHLETICS] });
    expect(headers(host)).toStrictEqual(['Name', 'Attribute', 'Rank', 'Modifier', 'Armor penalty']);
  });

  it('opens its table in a modal', async () => {
    const { host } = await renderSkills({ rows: [ARCANA] });
    expect(host.querySelector('dialog')).not.toBeNull();
  });

  it('opens inline when its presentation says so, as beside filters a modal would cover', async () => {
    const { host } = await renderSkills({ rows: [ARCANA], presentation: 'inline' });
    expect(host.querySelector('dialog')).toBeNull();
    expect(headers(host)).toContain('Name');
  });

  it('shows only the columns it is asked for', async () => {
    const { host } = await renderSkills({ rows: [ARCANA], columns: ['name', 'modifier'] });
    expect(headers(host)).toStrictEqual(['Name', 'Modifier']);
  });

  it('shows the facts of each row', async () => {
    const { host } = await renderSkills({ rows: [ARCANA, ATHLETICS] });
    expect(['Intelligence', 'Trained', '+5'].filter((fact) => !rowText(host, 0).includes(fact))).toStrictEqual([]);
    expect(['Strength', 'Expert', '-1'].filter((fact) => !rowText(host, 1).includes(fact))).toStrictEqual([]);
  });

  it('renders any entity from its own property list', async () => {
    const { host } = await render<TablePicker<DeityPickerRow>>(TablePicker, {
      rows: [deityRow({ id: 'sarenrae', name: 'Sarenrae' })],
      properties: DEITY_PROPERTIES,
      columns: DEITY_PICKER_COLUMNS,
    });

    expect(rowLabels(host)).toStrictEqual(['Sarenrae']);
    expect(headers(host)).toContain('Domains');
  });

  it('sorts by rank in the order of the ranks, ascending then descending', async () => {
    const rendered = await renderSkills({ rows: [ATHLETICS, ARCANA] });
    sortButton(rendered.host, RANK_HEADER).click();
    await settle(rendered.fixture);
    expect(rowLabels(rendered.host)).toStrictEqual(['Arcana', 'Athletics']);
    sortButton(rendered.host, RANK_HEADER).click();
    await settle(rendered.fixture);
    expect(rowLabels(rendered.host)).toStrictEqual(['Athletics', 'Arcana']);
  });

  it('sorts by modifier, ascending', async () => {
    const rendered = await renderSkills({ rows: [ARCANA, ATHLETICS] });
    sortButton(rendered.host, MODIFIER_HEADER).click();
    await settle(rendered.fixture);
    expect(rowLabels(rendered.host)).toStrictEqual(['Athletics', 'Arcana']);
  });

  it('sorts languages by how rare they are, not by the word for it', async () => {
    const rendered = await render<TablePicker<LanguagePickerRow>>(TablePicker, {
      rows: [
        languageRow({ id: 'aklo', name: 'Aklo', rarity: Rarity.Rare }),
        languageRow({ id: 'common', name: 'Common', rarity: Rarity.Common }),
        languageRow({ id: 'draconic', name: 'Draconic', rarity: Rarity.Uncommon }),
      ],
      properties: LANGUAGE_PROPERTIES,
      columns: LANGUAGE_PICKER_COLUMNS,
    });

    const RARITY_HEADER = 1;
    sortButton(rendered.host, RARITY_HEADER).click();
    await settle(rendered.fixture);
    expect(rowLabels(rendered.host)).toStrictEqual(['Common', 'Draconic', 'Aklo']);
  });

  it('keeps the order it was given until a sort is asked for', async () => {
    const { host } = await renderSkills({ rows: [ATHLETICS, ARCANA] });
    expect(rowLabels(host)).toStrictEqual(['Athletics', 'Arcana']);
  });

  it('says why a row cannot be picked', async () => {
    const { host } = await renderSkills({ rows: [ARCANA, LOCKED] });
    expect(rowText(host, 1)).toContain('Trained already');
  });

  it('shows skeleton rows while the content loads', async () => {
    const { host } = await renderSkills({ rows: [], loading: true });
    expect(host.querySelectorAll('fr-skeleton')).not.toHaveLength(0);
  });

  it('shows the empty state when nothing is on offer and nothing is loading', async () => {
    const { host } = await renderSkills({ rows: [] });
    expect(nameCells(host)).toHaveLength(0);
    expect(host.querySelectorAll('fr-skeleton')).toHaveLength(0);
    expect(host.querySelector('[role="grid"]')?.getAttribute('aria-rowcount')).toBe('1');
  });

  it('picks on click and commits the row', async () => {
    const rendered = await renderSkills({ rows: [ARCANA, ATHLETICS] });
    nameCellAt(rendered.host, 1).click();
    await settle(rendered.fixture);
    expect(rendered.fixture.componentInstance.value()).toBe('athletics');
    expect(rendered.commits()).toBe(1);
  });

  it('cancels on Escape and keeps the previous pick', async () => {
    const rendered = await renderSkills({ rows: [ARCANA, ATHLETICS], value: 'athletics' });
    await press(rendered, 'Escape');
    expect(rendered.cancels()).toBe(1);
    expect(rendered.fixture.componentInstance.value()).toBe('athletics');
  });

  it('searches by name', async () => {
    vi.useFakeTimers();
    const rendered = await renderSkills({ rows: [ARCANA, ATHLETICS] });
    search(rendered, 'ath');
    await vi.advanceTimersByTimeAsync(SEARCH_DELAY);
    await settle(rendered.fixture);
    expect(rowLabels(rendered.host)).toStrictEqual(['Athletics']);
  });

  describe('typing a Lore', () => {
    it('offers to add what is typed when no skill is named so', async () => {
      const { host } = await typed('Sailing');
      expect(rowLabels(host)).toStrictEqual(['Add the Lore "Sailing"']);
    });

    it('picks the typed name as a Lore and commits it', async () => {
      const rendered = await typed('Sailing');
      nameCellAt(rendered.host, 0).click();
      await settle(rendered.fixture);
      expect(rendered.fixture.componentInstance.value()).toBe('lore:Sailing');
      expect(rendered.commits()).toBe(1);
    });

    it('offers nothing for a name a listed skill or Lore already has', async () => {
      const { host } = await typed('scribing lore');
      expect(rowLabels(host)).toStrictEqual(['Scribing Lore']);
    });

    it('offers nothing unless a typed row is given', async () => {
      const { host } = await typed('Sailing', false);
      expect(rowLabels(host)).toStrictEqual([]);
    });
  });
});
