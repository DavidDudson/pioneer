import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { expect, within } from 'storybook/test';

import { Sheet } from './sheet.component';

type SheetStory = StoryObj<Sheet>;

const meta: Meta<Sheet> = {
  title: 'Layout/Sheet',
  component: Sheet,
  args: { title: 'Fireball', titleId: 'sheet-story-title' },
  render: (args) => ({
    props: args,
    template: `
      <fr-sheet [title]="title" [titleId]="titleId">
        <p>A burst of flame fills the area.</p>
      </fr-sheet>
    `,
  }),
};

export default meta;

/** The header and close button that `fr-modal` and `fr-drawer` share; the surface around it is theirs. */
export const Default: SheetStory = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Fireball' })).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Close Fireball' })).toBeVisible();
  },
};
