import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { expect, userEvent, within } from 'storybook/test';

import { RollFeatChoice } from './roll-feat-choice.component';

type RollFeatChoiceStory = StoryObj<RollFeatChoice>;

const meta: Meta<RollFeatChoice> = {
  title: 'Play/Roll feat choice',
  component: RollFeatChoice,
};

export default meta;

const CONSECRATE = { id: 'consecrate-spell', text: 'Consecrate Spell', on: true };
const REACH = { id: 'reach-spell', text: 'Reach Spell', on: false };
const PERFECT = { id: 'perfect-finisher', text: 'Perfect Finisher', on: false };

/** The spellshapes a cast may apply, one already on. */
export const CastFeats: RollFeatChoiceStory = {
  args: { heading: 'Spellshapes applied to this cast', options: [CONSECRATE, REACH] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Spellshapes applied to this cast')).toBeVisible();
    await expect(canvas.getByRole('button', { name: CONSECRATE.text })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: REACH.text })).toHaveAttribute('aria-pressed', 'false');
  },
};

/** The finisher a Strike may be made as. */
export const Finisher: RollFeatChoiceStory = {
  args: { heading: 'Finisher this Strike is made as', options: [PERFECT] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: PERFECT.text }));
    await expect(canvas.getByText('Finisher this Strike is made as')).toBeVisible();
  },
};
