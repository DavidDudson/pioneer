import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { Attribute, Proficiency } from '@pioneer/rules/sdk';

import { SKILL_PICKER_COLUMNS, SKILL_PROPERTIES } from '../properties/slot-properties';
import { typedLoreRow } from '../slot-picker/skill-lore-row';
import type { SkillPickerRow } from '../slot-picker/slot-picker-row';
import { skillRow } from '../testing/slot-picker-fixtures';
import { TablePicker } from './table-picker.component';

type SkillTableStory = StoryObj<TablePicker<SkillPickerRow>>;

const SKILLS: ReadonlyArray<SkillPickerRow> = [
  skillRow({ id: 'arcana', name: 'Arcana' }),
  skillRow({
    id: 'athletics',
    name: 'Athletics',
    attribute: Attribute.Strength,
    rank: Proficiency.Expert,
    modifier: -1,
    armorPenalty: -2,
  }),
  skillRow({ id: 'stealth', name: 'Stealth', disabledReason: 'Trained already' }),
];

/** Words as they are, for a story with no translator. */
const say = (key: string): string => key;

const meta: Meta<TablePicker<SkillPickerRow>> = {
  title: 'Rules/Table picker/Skills',
  component: TablePicker,
  argTypes: {
    rows: { control: false },
    properties: { control: false },
    columns: { control: false },
    value: { control: false },
    typedRow: { control: false },
    committed: { action: 'committed' },
    cancelled: { action: 'cancelled' },
  },
  args: {
    rows: SKILLS,
    properties: SKILL_PROPERTIES,
    columns: SKILL_PICKER_COLUMNS,
    ariaLabel: 'Skill',
  },
  parameters: { layout: 'padded' },
};

export default meta;

/** Rank sorts by how trained a skill is, not by the word for it. */
export const Skills: SkillTableStory = {};

/** What is typed in the search box and names no skill can be added as a Lore. */
export const WithTypedLore: SkillTableStory = {
  args: { typedRow: (query: string): SkillPickerRow | undefined => typedLoreRow(query, SKILLS, say) },
};
