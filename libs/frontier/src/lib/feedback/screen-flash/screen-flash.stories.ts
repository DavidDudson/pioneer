import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { FlashTone, ScreenFlash } from './screen-flash.component';

type ScreenFlashStory = StoryObj<ScreenFlash>;

const meta: Meta<ScreenFlash> = {
  title: 'Feedback/Screen flash',
  component: ScreenFlash,
  args: { tone: FlashTone.Celebrate },
};

export default meta;

/** A gold wash that fades. */
export const Celebrate: ScreenFlashStory = {};

/** A red wash that fades while it shakes. */
export const Alarm: ScreenFlashStory = { args: { tone: FlashTone.Alarm } };
