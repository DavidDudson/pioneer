import { argsToTemplate, moduleMetadata } from '@analogjs/storybook-angular';
import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { Droplet, Skull } from 'lucide';

import { MeterTone } from '../../feedback/meter/meter-tone';
import { Stack } from '../../layout/stack/stack.component';
import { BROKEN_IMAGE, storyImage } from '../../testing/story-images';
import { Badge } from '../../text/badge/badge.component';
import { Size } from '../../tokens';
import { AvatarDarkness, AvatarVignette, CharacterAvatar } from './character-avatar.component';
import type { AvatarRing } from './character-avatar.component';

type CharacterAvatarStory = StoryObj<CharacterAvatar>;

const PORTRAIT = storyImage({ width: 200, height: 200, fromHue: 30, toHue: 280 });

function ring(fill: number, tone: MeterTone, extra = 0): AvatarRing {
  return { fillShare: fill, extraShare: extra, tone, label: 'Seven tenths full' };
}

const meta: Meta<CharacterAvatar> = {
  title: 'Media/CharacterAvatar',
  component: CharacterAvatar,
  decorators: [moduleMetadata({ imports: [Stack, Badge] })],
  argTypes: {
    size: { control: 'inline-radio', options: Object.values(Size) },
    vignette: { control: 'inline-radio', options: Object.values(AvatarVignette) },
    darkness: { control: 'inline-radio', options: Object.values(AvatarDarkness) },
  },
  args: { name: 'Seelah of the Dawn', src: PORTRAIT, size: Size.Lg },
  render: (args) => ({
    props: args,
    template: `<fr-character-avatar ${argsToTemplate(args)} />`,
  }),
};

export default meta;

/** The portrait and name alone. */
export const Plain: CharacterAvatarStory = {};

/** An arc around the lower half, filled in a meter tone. */
export const Ring: CharacterAvatarStory = { args: { ring: ring(0.7, MeterTone.Success) } };

export const RingWarning: CharacterAvatarStory = { args: { ring: ring(0.4, MeterTone.Warning) } };

export const RingDanger: CharacterAvatarStory = { args: { ring: ring(0.15, MeterTone.Danger) } };

/** `extra` follows the fill, in the info tone. */
export const RingWithExtra: CharacterAvatarStory = { args: { ring: ring(0.6, MeterTone.Success, 0.2) } };

/** A red edge and a blood splatter over the portrait, with a cue that says it in words. */
export const Vignette: CharacterAvatarStory = {
  args: {
    ring: ring(0.3, MeterTone.Warning),
    vignette: AvatarVignette.Light,
    cue: { icon: Droplet, label: 'Bloodied' },
  },
};

export const VignetteFull: CharacterAvatarStory = {
  args: {
    ring: ring(0, MeterTone.Danger),
    vignette: AvatarVignette.Full,
    cue: { icon: Skull, label: 'Dying' },
  },
};

/** The portrait blackens in steps. */
export const Darkness: CharacterAvatarStory = {
  args: {
    ring: ring(0, MeterTone.Danger),
    vignette: AvatarVignette.Full,
    darkness: AvatarDarkness.Black,
    cue: { icon: Skull, label: 'Dying' },
  },
};

/** Text in place of initials: the GM. */
export const Text: CharacterAvatarStory = { args: { name: 'Amiri', src: undefined, text: 'GM' } };

/** No picture yet: the initials. */
export const Initials: CharacterAvatarStory = { args: { src: undefined } };

/** The picture failed to load, so the initials stand in. */
export const Failed: CharacterAvatarStory = { args: { src: BROKEN_IMAGE } };

/** A long name truncates inside the circle's width. */
export const LongName: CharacterAvatarStory = {
  args: { name: 'Seelah of the Dawn, Warden of the Long Road' },
};

/** Badges (conditions, gifts) overlap the portrait's top corners. */
export const WithBadges: CharacterAvatarStory = {
  render: (args) => ({
    props: args,
    template: `
      <fr-character-avatar ${argsToTemplate(args)}>
        <fr-badge frCharacterAvatarStart>2</fr-badge>
        <fr-badge frCharacterAvatarEnd>1</fr-badge>
      </fr-character-avatar>
    `,
  }),
};

export const Sizes: CharacterAvatarStory = {
  render: () => ({
    props: { sizes: Object.values(Size), portrait: PORTRAIT, ring: ring(0.45, MeterTone.Warning, 0.2) },
    template: `
      <fr-stack direction="horizontal" align="end" gap="md">
        @for (size of sizes; track size) {
          <fr-character-avatar name="Seelah" [src]="portrait" [ring]="ring" [size]="size" />
        }
      </fr-stack>
    `,
  }),
};
