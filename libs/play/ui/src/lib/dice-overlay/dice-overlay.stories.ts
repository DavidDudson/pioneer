import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { Natural } from '../roll-stage/roll-presentation';
import { DiceOverlay } from './dice-overlay.component';

type DiceOverlayStory = StoryObj<DiceOverlay>;

const meta: Meta<DiceOverlay> = {
  title: 'Dice/Dice overlay',
  component: DiceOverlay,
};

export default meta;

/** A transparent, click-through layer over the viewport; the page underneath stays usable. */
export const Default: DiceOverlayStory = {};

/** A natural 20 flashes gold over the layer. */
export const NaturalTwenty: DiceOverlayStory = { args: { burst: Natural.High } };
