import { argsToTemplate } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { Size } from '@pioneer/frontier';

import { VitalsAvatar } from './vitals-avatar.component';

type VitalsAvatarStory = StoryObj<VitalsAvatar>;

const meta: Meta<VitalsAvatar> = {
  title: 'Vitals/VitalsAvatar',
  component: VitalsAvatar,
  argTypes: {
    size: { control: 'inline-radio', options: Object.values(Size) },
  },
  args: { name: 'Seelah of the Dawn', current: 14, max: 20, temp: 0, size: Size.Lg },
  render: (args) => ({
    props: args,
    template: `<pio-vitals-avatar ${argsToTemplate(args)} />`,
  }),
};

export default meta;

export const Healthy: VitalsAvatarStory = { args: { current: 20 } };

/** At or below half: the ring turns warning. */
export const Wounded: VitalsAvatarStory = { args: { current: 8 } };

/** Below a quarter: the ring turns danger. */
export const Critical: VitalsAvatarStory = { args: { current: 3 } };

export const Down: VitalsAvatarStory = { args: { current: 0 } };

/** Temporary points follow the hit points on the ring. */
export const TemporaryHitPoints: VitalsAvatarStory = { args: { current: 20, temp: 6 } };

/** At half HP the red vignette and splatter start, with a Bloodied cue. */
export const Bloodied: VitalsAvatarStory = { args: { current: 10 } };

/** A few hit points left: the vignette and splatter are strong. */
export const NearDeath: VitalsAvatarStory = { args: { current: 2 } };

/** At 0 HP and rolling death saves, none failed yet. */
export const DeathSavesBegin: VitalsAvatarStory = { args: { current: 0, failedSaves: 0 } };

export const OneFailedSave: VitalsAvatarStory = { args: { current: 0, failedSaves: 1 } };

export const TwoFailedSaves: VitalsAvatarStory = { args: { current: 0, failedSaves: 2 } };

/** The third failed save: the portrait is black. */
export const ThreeFailedSaves: VitalsAvatarStory = { args: { current: 0, failedSaves: 3 } };

/** No maximum, so no ring and no wounds. */
export const NoHitPoints: VitalsAvatarStory = {
  args: { current: undefined, max: undefined },
  // `argsToTemplate` leaves out undefined args, and both inputs are required, so bind them by hand.
  render: (args) => ({
    props: args,
    template: `<pio-vitals-avatar name="${args.name}" [current]="undefined" [max]="undefined" />`,
  }),
};
