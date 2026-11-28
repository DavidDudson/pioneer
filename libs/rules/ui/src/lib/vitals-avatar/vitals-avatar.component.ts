import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import {
  AvatarDarkness,
  AvatarVignette,
  CharacterAvatar,
  injectTranslate,
  LocaleFormat,
  meterTone,
  Size,
} from '@pioneer/frontier';
import type { AvatarCue, AvatarRing } from '@pioneer/frontier';
import { clamp } from '@pioneer/shared/utils';
import { Droplet, Skull } from 'lucide';

import { VitalsAvatarMessage } from './vitals-avatar-messages';
import { BLOODIED_SHARE, DANGER_SHARE, WoundCue, wounds } from './wounds';

/** Wound overlay steps, from none to the strongest; a strength of 0..1 is rounded up onto them. */
const VIGNETTE_STEPS = [
  AvatarVignette.None,
  AvatarVignette.Faint,
  AvatarVignette.Light,
  AvatarVignette.Heavy,
  AvatarVignette.Full,
] as const;

const DARKNESS_STEPS = [AvatarDarkness.None, AvatarDarkness.Dim, AvatarDarkness.Dark, AvatarDarkness.Black] as const;

/** Float noise below this must not tip a strength sitting exactly on a step boundary into the next step. */
const STEP_NOISE = 1e-9;

/** The step a strength of 0..1 rounds up onto, for a list of `count` steps. */
function stepIndex(strength: number, count: number): number {
  return Math.max(Math.ceil(strength * (count - 1) - STEP_NOISE), 0);
}

/**
 * A character's avatar with its health: `fr-character-avatar` drawing the hit points as a ring, and the wounds (see
 * `wounds`) as a red vignette and splatter from half HP down, a blackening for each failed death save, and a Dying
 * or Bloodied cue. It takes numbers, not a character, so the party row and the sheet share it. Without a max (the
 * GM) there is no ring and no wounds.
 *
 * The ring shows `current` of `max` in the meter tones (success, warning at or below half, danger below a quarter),
 * and `temp` points after it. The ring's whole is `max` or `current + temp`, whichever is larger, so temporary HP
 * never overflows it. Project badges into the corners as `fr-character-avatar` does.
 */
@Component({
  selector: 'pio-vitals-avatar',
  imports: [CharacterAvatar],
  templateUrl: './vitals-avatar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-block' },
})
export class VitalsAvatar {
  readonly #format = inject(LocaleFormat);
  readonly #translate = injectTranslate();

  public readonly name = input.required<string>();
  public readonly src = input<string | undefined>(undefined);
  /** Current and maximum hit points. Pass `undefined` for someone with none, such as the GM: no ring, no wounds. */
  public readonly current = input.required<number | undefined>();
  public readonly max = input.required<number | undefined>();
  /** Written in the circle instead of the initials, such as "GM". */
  public readonly text = input<string | undefined>(undefined);
  public readonly temp = input(0);
  public readonly size = input<Size>(Size.Lg);
  /** Failed death saves so far; leave unset while none are being rolled. */
  public readonly failedSaves = input<number | undefined>(undefined);

  /** HP as non-negative amounts: current never past max, temp never negative. */
  readonly #amounts = computed(() => {
    const max = Math.max(this.max() ?? 0, 0);

    return { max, current: clamp(this.current() ?? 0, 0, max), temp: Math.max(this.temp(), 0) };
  });

  readonly #wounds = computed(() => {
    const { max, current } = this.#amounts();

    return wounds({ current, max, failedSaves: this.failedSaves() });
  });

  protected readonly ring = computed((): AvatarRing | undefined => {
    const { max, current, temp } = this.#amounts();

    if (max === 0) {
      return undefined;
    }

    const whole = Math.max(max, current + temp);

    const numbers = {
      current: this.#format.number(current),
      max: this.#format.number(max),
      temp: this.#format.number(temp),
    };

    return {
      fill: current / whole,
      extra: temp / whole,
      tone: meterTone({
        value: current,
        min: 0,
        max,
        low: max * DANGER_SHARE,
        high: max * BLOODIED_SHARE,
        optimum: max,
      }),
      label: this.#translate()(temp > 0 ? VitalsAvatarMessage.HpTemp : VitalsAvatarMessage.Hp, numbers),
    };
  });

  protected readonly vignette = computed(
    () => VIGNETTE_STEPS[stepIndex(this.#wounds().vignette, VIGNETTE_STEPS.length)] ?? AvatarVignette.Full,
  );

  protected readonly darkness = computed(
    () => DARKNESS_STEPS[stepIndex(this.#wounds().darkness, DARKNESS_STEPS.length)] ?? AvatarDarkness.Black,
  );

  /** The cue in words and icon, for the bloodied and dying states. */
  protected readonly cue = computed((): AvatarCue | undefined => {
    const { cue } = this.#wounds();

    if (cue === WoundCue.None) {
      return undefined;
    }

    return cue === WoundCue.Dying
      ? { icon: Skull, label: this.#translate()(VitalsAvatarMessage.Dying) }
      : { icon: Droplet, label: this.#translate()(VitalsAvatarMessage.Bloodied) };
  });
}
