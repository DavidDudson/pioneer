import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { expect, userEvent, within } from 'storybook/test';

import { spendNothing, SWAP_AMPHIBIOUS } from './familiar-abilities.fixtures';
import { FamiliarSwap } from './familiar-swap.component';

type FamiliarSwapStory = StoryObj<FamiliarSwap>;

const meta: Meta<FamiliarSwap> = {
  title: 'Rules/Familiar swap',
  component: FamiliarSwap,
  args: { swaps: [SWAP_AMPHIBIOUS], spent: false, swap: spendNothing },
};

export default meta;

/** An ability Versatile Form can change: Change shows what could take its place in place; Escape closes it. */
export const Available: FamiliarSwapStory = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Change Amphibious' }));
    await expect(canvas.getByRole('combobox', { name: 'Search' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('button', { name: 'Change Amphibious' })).toBeVisible();
  },
};

/** The day's change is used. */
export const Spent: FamiliarSwapStory = {
  args: { spent: true },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByText('Already changed an ability today. It comes back at daily preparations.'),
    ).toBeVisible();
  },
};
