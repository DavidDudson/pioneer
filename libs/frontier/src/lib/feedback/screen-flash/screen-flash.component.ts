import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { ValueOf } from '@pioneer/shared/kernel';
import { cva } from 'class-variance-authority';

/** What a flash says: `celebrate` is a gold wash, `alarm` a red one that also shakes. */
export const FlashTone = { Celebrate: 'celebrate', Alarm: 'alarm' } as const;

export type FlashTone = ValueOf<typeof FlashTone>;

const flashClasses = cva('border-lg pointer-events-none fixed inset-none z-overlay block', {
  variants: {
    tone: {
      [FlashTone.Celebrate]: 'animate-flash border-celebrate bg-celebrate',
      [FlashTone.Alarm]: 'animate-flash-shake border-alarm bg-alarm',
    } satisfies Record<FlashTone, string>,
  },
});

/**
 * A flash over the whole viewport: a gold wash and frame for `celebrate`, a red one that also shakes for `alarm`. It
 * fades on its own, never takes a click, focus or a screen reader's attention, and reduced motion shortens it to
 * nothing.
 *
 * ```html
 * <fr-screen-flash tone="celebrate" />
 * ```
 */
@Component({
  selector: 'fr-screen-flash',
  templateUrl: './screen-flash.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()', 'aria-hidden': 'true' },
})
export class ScreenFlash {
  public readonly tone = input.required<FlashTone>();

  protected readonly classes = computed((): string => flashClasses({ tone: this.tone() }));
}
