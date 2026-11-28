import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { FlashTone, ScreenFlash } from './screen-flash.component';

type ScreenFlashStory = StoryObj<ScreenFlash>;

const meta: Meta<ScreenFlash> = {
  title: 'Feedback/Screen flash',
  component: ScreenFlash,
  args: { tone: FlashTone.Celebrate },
};

export default meta;

/** A gold wash and frame that fade. */
export const Celebrate: ScreenFlashStory = {};

/** A red wash and frame that fade while they shake. */
export const Alarm: ScreenFlashStory = { args: { tone: FlashTone.Alarm } };
