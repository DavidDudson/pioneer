import type { ValueOf } from '@pioneer/shared/kernel';

/**
 * Every `@keyframes` in frontier's stylesheet, with the motion token its duration and easing come from and what it is
 * for. `bun run verify-styles` (tools/check-built-css.ts) fails on a keyframe missing from here, or listed here but
 * gone from the CSS. The decorative animations are all `emphasis` uses: one-off attention cues, and loops that are
 * multiples of that duration.
 *
 * Add an entry when you add a `@keyframes` to `frontier.css`.
 */
export const MotionToken = {
  Enter: 'enter',
  Exit: 'exit',
  Move: 'move',
  Emphasis: 'emphasis',
} as const;

export type MotionToken = ValueOf<typeof MotionToken>;

export interface MotionKeyframe {
  readonly token: MotionToken;
  readonly use: string;
}

export const MOTION_KEYFRAMES = {
  'fr-pop': { token: MotionToken.Emphasis, use: 'Save tick and roll toast pop in' },
  'fr-flash': { token: MotionToken.Emphasis, use: 'Natural 20 and natural 1 screen flash' },
  'fr-shake': { token: MotionToken.Emphasis, use: 'Natural 1 screen shake' },
  'fr-rune-pulse': { token: MotionToken.Emphasis, use: 'Rune glow pulse (loop)' },
  'fr-shimmer': { token: MotionToken.Emphasis, use: 'Skeleton shimmer (loop)' },
  'fr-wiggle': { token: MotionToken.Emphasis, use: 'Gift wiggle (loop)' },
  'fr-status-turn': { token: MotionToken.Emphasis, use: 'Pending arc on a control border (loop)' },
  'fr-status-flash': { token: MotionToken.Emphasis, use: 'Success and error flash on a control border' },
} as const satisfies Readonly<Record<string, MotionKeyframe>>;
