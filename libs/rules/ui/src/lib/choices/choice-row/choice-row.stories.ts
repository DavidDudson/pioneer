import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { message } from '@pioneer/shared/kernel';
import { expect, within } from 'storybook/test';

import { elfChoice, REPLACED_CHOICE } from '../../testing/choices-fixtures';
import { ChoicesMessage } from '../choices-messages';
import { ChoiceRow } from './choice-row.component';

type ChoiceRowStory = StoryObj<ChoiceRow>;

const ANCESTRY = elfChoice(0);
const PLANNED = elfChoice(3);
const INVALID_PLANNED = elfChoice(4);
const HIDDEN = elfChoice(6);

const meta: Meta<ChoiceRow> = {
  title: 'Rules/Choice row',
  component: ChoiceRow,
};

export default meta;

/** A chosen choice. */
export const Chosen: ChoiceRowStory = {
  args: { line: ANCESTRY },
};

/** A boost placed for a level the character has not reached. */
export const Planned: ChoiceRowStory = {
  args: { line: PLANNED },
};

/** Invalid at a planned level: the badge names the level and the reason shows beneath. */
export const Invalid: ChoiceRowStory = {
  args: { line: INVALID_PLANNED },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Needs a new choice at level 5')).toBeVisible();
  },
};

/** A pick kept from a choice the character no longer has. */
export const Kept: ChoiceRowStory = {
  args: { line: HIDDEN },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Kept, not on the character')).toBeVisible();
  },
};

/** A chosen choice offers a toggle that keeps it when the rest are re-rolled; here it is kept. */
export const Lockable: ChoiceRowStory = {
  args: { line: ANCESTRY, lockable: true, locked: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Keep Ancestry when re-rolling' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  },
};

/** A kept choice the server could not keep: its reason shows beneath it. */
export const LockProblem: ChoiceRowStory = {
  args: {
    line: ANCESTRY,
    lockable: true,
    locked: true,
    problem: message(ChoicesMessage.Keep, { choice: 'Ancestry' }),
  },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Keep Ancestry when re-rolling')).toBeVisible();
  },
};

/** A legacy pick a newer entry replaces: a small mark offers the swap. */
export const Replaced: ChoiceRowStory = {
  args: { line: REPLACED_CHOICE },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: 'Old Charge has a newer version' })).toBeVisible();
  },
};
