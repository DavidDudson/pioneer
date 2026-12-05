import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import { Clamp } from '../../layout/clamp/clamp.component';
import { Text } from '../text/text.component';

type TipStory = StoryObj<Clamp>;

const meta: Meta<Clamp> = {
  title: 'Text/Full text tip',
  component: Clamp,
  decorators: [],
};

export default meta;

/** A description cut off after one line: focus or hover shows all of it; one that fits shows nothing. */
export const TruncatedDescription: TipStory = {
  render: () => ({
    moduleMetadata: { imports: [Text] },
    template: `<div style="width: 16rem"><fr-text truncate>The quick brown fox jumps over the lazy dog, then circles back for a second look at the fence.</fr-text></div>`,
  }),
  play: async ({ canvasElement }) => {
    const text = within(canvasElement).getByText(/quick brown fox/u);
    // The text becomes a tab stop once the size observer has seen it cut off.
    await waitFor(async () => expect(text).toHaveAttribute('tabindex', '0'));
    await userEvent.tab();
    await expect(text).toHaveFocus();
    await expect(within(document.body).getByRole('tooltip')).toHaveTextContent(/second look at the fence/u);
  },
};

/** Short text that fits is not a tab stop and shows no tooltip. */
export const Fits: TipStory = {
  render: () => ({
    moduleMetadata: { imports: [Text] },
    template: '<fr-text truncate>Fits</fr-text>',
  }),
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByText('Fits')).not.toHaveFocus();
  },
};
