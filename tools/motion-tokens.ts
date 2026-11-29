/** Class-name check for motion utilities: durations, easings, animations and transitions come from frontier's motion tokens. */
export const MOTION_TOKEN_MESSAGES = {
  motion:
    '`{{variant}}` is not a motion token. Use `duration-` and `ease-` with enter, exit, move or emphasis, an `animate-*` token from frontier.css, or a frontier `transition-*` utility.',
} as const;

export interface MotionTokenProblem {
  readonly messageId: keyof typeof MOTION_TOKEN_MESSAGES;
  readonly variant: string;
}

export const MOTION_ROLES: ReadonlySet<string> = new Set(['enter', 'exit', 'move', 'emphasis']);

/** The `--animate-*` tokens in frontier.css `@theme`. */
export const ANIMATIONS: ReadonlySet<string> = new Set([
  'shimmer',
  'rune-pulse',
  'pop',
  'flash',
  'flash-shake',
  'wiggle',
  'none',
]);

/** Frontier's own `@utility transition-*`, and the property-only ones that stay on `opacity`, `transform` or colour. */
export const TRANSITIONS: ReadonlySet<string> = new Set([
  'fade',
  'fade-width',
  'dock',
  'colors',
  'opacity',
  'transform',
  'none',
]);

const ALLOWED_NAMES = new Map([
  ['duration', MOTION_ROLES],
  ['ease', MOTION_ROLES],
  ['animate', ANIMATIONS],
  ['transition', TRANSITIONS],
]);

const NO_SEPARATOR = -1;

/** Whether a utility (no variants, `!` or leading `-`) is a motion utility that is not a token. */
export function motionTokenProblem(base: string, token: string): MotionTokenProblem | undefined {
  const separator = base.indexOf('-');
  const family = separator === NO_SEPARATOR ? base : base.slice(0, separator);
  const allowed = ALLOWED_NAMES.get(family);

  if (allowed === undefined) {
    return undefined;
  }

  if (separator !== NO_SEPARATOR && allowed.has(base.slice(separator + 1))) {
    return undefined;
  }

  return { messageId: 'motion', variant: token };
}
