import { applicationConfig } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { EffectStatusKind, spellAtRank } from '@pioneer/rules/engine';
import { RuleNumber } from '@pioneer/rules/rule-elements';
import { SpellRank } from '@pioneer/rules/sdk';

import { FIREBALL as FIREBALL_DATA } from '../testing/spell-fixtures';
import { HELD_TRAIT_PREVIEWS } from '../trait-chip/trait-chip.fixtures';
import { provideEntryPreviews } from './entry-preview';
import { adjustStrikePreviewEffect, strikePreviewEffect } from './entry-preview-strike.fixtures';
import { EntryPreviewView } from './entry-preview.component';
import {
  CLUMSY_ENDINGS_ONLY_PREVIEW,
  CLUMSY_ENDINGS_PREVIEW,
  CLUMSY_FORMULA_PREVIEW,
  CLUMSY_PREVIEW,
  DYING_STAGES_PREVIEW,
  FIREBALL,
  FIREBALL_PREVIEW,
  modifierPreviewEffect,
  notSummarisedPreviewEffect,
} from './entry-preview.fixtures';
import {
  ALTERATION_LINE,
  DEGREE_LINE,
  DICE_LINE,
  NOTE_LINE,
  ROLL_TWICE_LINE,
  rollPreviewEffect,
  SPECIALIZATION_LINE,
} from './entry-preview.roll-fixtures';

type EntryPreviewStory = StoryObj<EntryPreviewView>;

const meta: Meta<EntryPreviewView> = {
  title: 'Rules/Entry preview',
  component: EntryPreviewView,
  args: { preview: FIREBALL_PREVIEW },
};

export default meta;

/** The card a reference or row opens: name, level, traits, the opening of the description and its source. */
export const Spell: EntryPreviewStory = {};

/** An entry with no level or traits shows its name, summary and source alone. */
export const Bare: EntryPreviewStory = {
  args: { preview: { ...FIREBALL_PREVIEW, level: undefined, traits: [] } },
};

/** A condition the character has: its value beside the name, and what it changes with that value applied. */
export const ConditionWithValue: EntryPreviewStory = {
  args: { preview: CLUMSY_PREVIEW },
};

/** What an entry would do to the character: a bonus, a line that counts only sometimes, and an element not summarised. */
export const WouldDo: EntryPreviewStory = {
  args: {
    preview: {
      ...FIREBALL_PREVIEW,
      effects: [
        modifierPreviewEffect(FIREBALL, { statistic: 'Perception', selector: 'perception', value: 1 }),
        modifierPreviewEffect(FIREBALL, {
          statistic: 'Armor Class',
          selector: 'ac',
          value: 2,
          status: { kind: EffectStatusKind.Conditional, summary: undefined },
        }),
        strikePreviewEffect(FIREBALL),
        adjustStrikePreviewEffect(FIREBALL, {
          property: 'reach',
          mode: 'add',
          value: RuleNumber.parse(5),
          reach: 'all',
        }),
        notSummarisedPreviewEffect(FIREBALL),
      ],
    },
  },
};

/** A bonus an `AdjustModifier` changed names the entries that did. */
export const Adjusted: EntryPreviewStory = {
  args: {
    preview: {
      ...FIREBALL_PREVIEW,
      effects: [
        {
          ...modifierPreviewEffect(FIREBALL, { statistic: 'Perception', selector: 'perception', value: 2 }),
          adjusters: ['Golem Form', 'Mage Armor'],
        },
      ],
    },
  },
};

/** What an entry would do to rolls: dice it adds, a degree it moves, fortune, a note and a critical specialization. */
export const WouldChangeRolls: EntryPreviewStory = {
  args: {
    preview: {
      ...FIREBALL_PREVIEW,
      effects: [
        rollPreviewEffect(FIREBALL, { element: DICE_LINE, targets: ['Strike damage'] }),
        rollPreviewEffect(FIREBALL, { element: ALTERATION_LINE, targets: ['Strike damage'] }),
        rollPreviewEffect(FIREBALL, { element: DEGREE_LINE, targets: ['Saving throws'] }),
        rollPreviewEffect(FIREBALL, { element: ROLL_TWICE_LINE, targets: ['Skill checks'] }),
        rollPreviewEffect(FIREBALL, { element: NOTE_LINE, targets: ['Strike damage'] }),
        rollPreviewEffect(FIREBALL, { element: SPECIALIZATION_LINE }),
      ],
    },
  },
};

/** A spell with ranks: pick the rank to cast it at and the card shows its damage and area there, and its effects. */
export const SpellRanks: EntryPreviewStory = {
  args: {
    preview: {
      ...FIREBALL_PREVIEW,
      ranks: {
        from: SpellRank.parse(3),
        cast: (rank) => spellAtRank(FIREBALL_DATA, rank),
        effects: (rank) => [
          modifierPreviewEffect(FIREBALL, { statistic: 'Perception', selector: 'perception', value: rank }),
        ],
      },
    },
  },
};

/** A condition the character has, with how it ends: by itself, by a check at its value, by an action, and by others. */
export const ConditionEndings: EntryPreviewStory = {
  args: { preview: CLUMSY_ENDINGS_ONLY_PREVIEW },
};

/** A condition the character has, with what it has to ease it: a spell, a consumable it has run out of, a counteract. */
export const ConditionEaseOptions: EntryPreviewStory = {
  args: { preview: CLUMSY_ENDINGS_PREVIEW },
};

/** The same condition when the character has nothing that eases it: no section at all. */
export const ConditionWithoutEaseOptions: EntryPreviewStory = {
  args: { preview: CLUMSY_ENDINGS_ONLY_PREVIEW },
};

/** A condition whose effect scales with its value says the rule once. */
export const ConditionFormula: EntryPreviewStory = {
  args: { preview: CLUMSY_FORMULA_PREVIEW },
};

/** A condition whose values each do something lists every stage, with the one held marked. */
export const ConditionStages: EntryPreviewStory = {
  args: { preview: DYING_STAGES_PREVIEW },
};

/** Each trait is a chip that opens its own card; one with no entry on the page stays a plain chip. */
export const TraitCards: EntryPreviewStory = {
  decorators: [applicationConfig({ providers: [provideEntryPreviews(HELD_TRAIT_PREVIEWS)] })],
};
