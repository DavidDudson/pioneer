import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { ValueOf } from '@pioneer/shared/kernel';
import { clamp } from '@pioneer/shared/utils';
import { cva } from 'class-variance-authority';

import { METER_TONES } from '../../feedback/meter/meter-tone';
import type { MeterTone } from '../../feedback/meter/meter-tone';
import type { IconGlyph } from '../../icon/icon-glyph';
import { Icon } from '../../icon/icon.component';
import { FullTextTip } from '../../text/full-text-tip/full-text-tip.directive';
import { elevationVariants, Size } from '../../tokens';
import { Avatar } from '../avatar/avatar.component';
import { ringGlyph } from './ring-glyph';

/** How strong the red edge and the blood splatter over the portrait are, from none to the strongest. */
export const AvatarVignette = {
  None: 'none',
  Faint: 'faint',
  Light: 'light',
  Heavy: 'heavy',
  Full: 'full',
} as const;

export type AvatarVignette = ValueOf<typeof AvatarVignette>;

/** How far the portrait is blackened, from none to black. */
export const AvatarDarkness = {
  None: 'none',
  Dim: 'dim',
  Dark: 'dark',
  Black: 'black',
} as const;

export type AvatarDarkness = ValueOf<typeof AvatarDarkness>;

/** An arc around the lower half of the portrait: a share of the whole (0..1) in a meter tone, then another after it. */
export interface AvatarRing {
  readonly fillShare: number;
  readonly extraShare: number;
  readonly tone: MeterTone;
  readonly label: string;
}

/** A small icon at the top of the portrait that says in words what the overlays only show, such as "Dying". */
export interface AvatarCue {
  readonly icon: IconGlyph;
  readonly label: string;
}

const ARC_START = 0;
const ARC_END = 1;

const OVERLAY = 'pointer-events-none absolute inset-none forced-colors:hidden';
const portraitClasses = cva('relative block clip-circle')();

const vignetteVariants = cva(OVERLAY, {
  variants: {
    step: {
      none: 'hidden',
      faint: 'vignette-faint',
      light: 'vignette-light',
      heavy: 'vignette-heavy',
      full: 'vignette-full',
    } satisfies Record<AvatarVignette, string>,
  },
});

const splatterVariants = cva(OVERLAY, {
  variants: {
    step: {
      none: 'hidden',
      faint: 'splatter-faint',
      light: 'splatter-light',
      heavy: 'splatter-heavy',
      full: 'splatter-full',
    } satisfies Record<AvatarVignette, string>,
  },
});

const darknessVariants = cva(OVERLAY, {
  variants: {
    step: {
      none: 'hidden',
      dim: 'darkness-dim',
      dark: 'darkness-dark',
      black: 'darkness-black',
    } satisfies Record<AvatarDarkness, string>,
  },
});

const cueClasses = cva('pointer-events-none absolute inset-x-none top-xs flex justify-center')();

/** A surface chip, so the cue's contrast does not depend on the red vignette beneath it. */
const cueChipClasses = cva(`border p-3xs ${elevationVariants.raised}`)();
const ringClasses = cva('pointer-events-none absolute inset-none')();
const nameClasses = cva('absolute inset-x-none -bottom-2xs flex justify-center')();

const nameTextClasses = cva(
  `max-w-full truncate border px-xs text-caption text-fg-default ${elevationVariants.raised}`,
)();

const startClasses = cva('absolute -start-2xs -top-2xs clip-circle')();
const endClasses = cva('absolute -end-2xs -top-2xs clip-circle')();

/**
 * A character's portrait as a circle (or the initials, via `fr-avatar`), with the name across the bottom edge.
 * Presentational: it draws the `ring`, `vignette`, `darkness` and `cue` it is given. Forced colours drop the overlays
 * and keep the cue, so the state never rests on colour alone.
 *
 * Project overlapping badges (conditions, gifts) into the top corners:
 *
 * ```html
 * <fr-character-avatar [name]="name" [src]="portrait" [ring]="ring">
 *   <fr-badge frCharacterAvatarStart>…</fr-badge>
 *   <fr-badge frCharacterAvatarEnd>…</fr-badge>
 * </fr-character-avatar>
 * ```
 *
 * The circle is a clip, not a border radius: frontier has no rounded corners (see `clip-circle` in frontier.css).
 */
@Component({
  selector: 'fr-character-avatar',
  imports: [Avatar, FullTextTip, Icon],
  templateUrl: './character-avatar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'relative inline-block p-xs' },
})
export class CharacterAvatar {
  public readonly name = input.required<string>();
  public readonly src = input<string | undefined>(undefined);
  /** Written in the circle instead of the initials, such as "GM". */
  public readonly text = input<string | undefined>(undefined);
  public readonly size = input<Size>(Size.Lg);
  /** The arc around the portrait; leave unset for none. */
  public readonly ring = input<AvatarRing | undefined>(undefined);
  public readonly vignette = input<AvatarVignette>(AvatarVignette.None);
  public readonly darkness = input<AvatarDarkness>(AvatarDarkness.None);
  public readonly cue = input<AvatarCue | undefined>(undefined);

  protected readonly overlays = computed(() => ({
    vignette: vignetteVariants({ step: this.vignette() }),
    splatter: splatterVariants({ step: this.vignette() }),
    darkness: darknessVariants({ step: this.darkness() }),
  }));

  protected readonly ringGlyphs = computed(() => {
    const ring = this.ring();

    if (ring === undefined) {
      return undefined;
    }

    const fill = clamp(ring.fillShare, ARC_START, ARC_END);
    const end = clamp(fill + ring.extraShare, fill, ARC_END);

    return {
      label: ring.label,
      tone: METER_TONES[ring.tone],
      track: ringGlyph(ARC_START, ARC_END),
      fill: ringGlyph(ARC_START, fill),
      extra: ringGlyph(fill, end),
    };
  });

  protected readonly portraitClasses = portraitClasses;
  protected readonly cueClasses = cueClasses;
  protected readonly cueChipClasses = cueChipClasses;
  protected readonly ringClasses = ringClasses;
  protected readonly nameClasses = nameClasses;
  protected readonly nameTextClasses = nameTextClasses;
  protected readonly startClasses = startClasses;
  protected readonly endClasses = endClasses;
}
