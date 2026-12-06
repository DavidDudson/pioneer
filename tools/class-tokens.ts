/**
 * Every Tailwind class in frontier comes from a semantic token. Shared by the
 * oxlint `class-tokens` rule, which checks the class strings in `cva()` /
 * `cx()` calls and component `host.class`.
 *
 * Banned, because each bypasses the token tiers in src/styles:
 * - arbitrary values and variants: `h-[2.75rem]`, `p-(--x)`, `data-[x=y]:`;
 * - pixel values: `h-px`, `border-2px`;
 * - raw scale numbers: `opacity-50`, `z-10`, `duration-150`, `w-1/2`, `bg-x/50`;
 * - `!important` modifiers;
 * - rounded corners and shadows (`rounded-*`, `shadow-*`, `ring-*`, …):
 *   frontier is sharp and flat, so no theme can bring them back;
 * - physical directions (`ml-*`, `pr-*`, `left-*`, `border-l`, `text-right`, …):
 *   logical ones (`ms-*`, `pe-*`, `start-*`, `border-s`, `text-end`) flip for
 *   right-to-left locales. Safe-area padding (`pl-safe-left`) stays physical,
 *   because a notch is on a physical edge;
 * - system colours (`bg-system-highlight`) outside a `forced-colors:` variant, and
 *   theme colours inside one: in forced-colours mode the browser replaces every
 *   colour except a system colour, and outside it system colours ignore the theme;
 * - the removed `*-emphasis` and `*-on-emphasis` status-role colours (use `solid` and `on-solid`);
 * - `duration-*`, `ease-*`, `animate-*` and `transition-*` that are not motion tokens (./motion-tokens.ts);
 * plus the layout-variant rules in ./layout-variants.ts.
 *
 * Numbers that are counts, not sizes, are allowed (`grid-cols-3`, `flex-1`).
 * Token names that end in a step (`gap-2xs`, `p-3xl`) are not numbers.
 */
import { LAYOUT_VARIANT_MESSAGES, layoutVariantProblem } from './layout-variants.ts';
import { MOTION_TOKEN_MESSAGES, motionTokenProblem } from './motion-tokens.ts';

export const CLASS_TOKEN_MESSAGES = {
  ...LAYOUT_VARIANT_MESSAGES,
  ...MOTION_TOKEN_MESSAGES,
  arbitrary:
    '`{{variant}}` uses an arbitrary value or variant. Add a semantic token to src/styles (or a @custom-variant) and use its utility.',
  px: '`{{variant}}` is a pixel value. Use a spacing or size token.',
  numeric:
    '`{{variant}}` uses a raw scale number. Use a semantic token (e.g. `opacity-disabled`, `z-sticky`, `duration-move`).',
  important: '`{{variant}}` forces `!important`. Fix the conflicting classes in the cva instead.',
  physical:
    '`{{variant}}` is a physical direction and will not flip for right-to-left locales. Use the logical utility (`ms`/`me`, `ps`/`pe`, `start`/`end`, `border-s`/`border-e`, `text-start`/`text-end`).',
  sharp:
    '`{{variant}}` rounds corners or casts a shadow. Frontier is sharp and flat: separate with borders and surface colours.',
  systemColour:
    '`{{variant}}` uses a system colour outside `forced-colors:`. System colours are for forced-colours mode only; use a theme colour token.',
  forcedColour:
    '`{{variant}}` sets a theme colour under `forced-colors:`, where the browser replaces it. Use a system colour (`bg-system-highlight`, …).',
  removedColour:
    '`{{variant}}` names a removed status-role token. `emphasis` is `solid` and `on-emphasis` is `on-solid`: use the `solid` utilities.',
} as const;

export interface ClassTokenProblem {
  readonly messageId: keyof typeof CLASS_TOKEN_MESSAGES;
  readonly variant: string;
}

const ARBITRARY = /[[\]()]/u;
const PIXEL = /(?:^|-)px$|\dpx\b/u;

/** Corner radius (but for the one `rounded-toast`, ADR-0074) and every shadow-like utility (box, inset, ring, drop, text). */
const SHARP = /^(?:rounded(?!-toast$)|shadow|inset-shadow|ring|inset-ring|drop-shadow|text-shadow)(?:-|$)/u;

/** Token steps like `2xs` / `3xl`: digits that are part of a name, not a value. */
const TOKEN_STEP = /(?<=-)\d?x[sl](?=$|-)/gu;
const DIGIT = /\d/u;

/** Left/right utilities; logical equivalents flip with `dir`. Safe-area insets are physical by nature. */
const PHYSICAL =
  /^(?:(?:scroll-)?[mp][lr]-(?!safe-)|(?:left|right)-|border-[lr](?:-|$)|(?:text|float|clear)-(?:left|right)$|rounded-[lr])/u;

/** Utilities whose number is a count or a flex factor, not a length. */
const COUNTS =
  /^(?:grid-cols-\d+|grid-rows-\d+|col-span-\d+|row-span-\d+|line-clamp-\d+|order-\d+|flex-1|grow-0|shrink-0)$/u;

/** A colour utility (`bg-`, `text-`, `border-s-`, …) naming a system colour token (`bg-system-highlight`). */
const SYSTEM_COLOUR =
  /^(?:bg|text|border(?:-[xytbse])?|divide|outline|decoration|placeholder|caret|accent|fill|stroke)-system-/u;

/** A colour utility naming a theme colour token (`text-accent-fg`). */
const THEME_COLOUR =
  /^(?:bg|text|border(?:-[xytbse])?|divide|outline|decoration|placeholder|caret|accent|fill|stroke)-(?:surface|fg|line|accent|danger|success|warning|info|damage)-/u;

/** The retired `<role>-emphasis` and `<role>-on-emphasis` colour utilities (`duration-emphasis` is motion and stays). */
const REMOVED_COLOUR =
  /^(?:bg|text|border(?:-[xytbse])?|divide|outline|decoration|placeholder|caret|accent|fill|stroke)-(?:accent|danger|success|warning|info)-(?:on-)?emphasis$/u;

const FORCED_COLORS = 'forced-colors';

/** System colours only under `forced-colors:`, and only system colours there. */
function forcedColourProblem(
  variants: ReadonlyArray<string>,
  base: string,
  token: string,
): ClassTokenProblem | undefined {
  const forced = variants.includes(FORCED_COLORS);

  if (!forced && SYSTEM_COLOUR.test(base)) {
    return { messageId: 'systemColour', variant: token };
  }

  if (forced && THEME_COLOUR.test(base)) {
    return { messageId: 'forcedColour', variant: token };
  }

  return undefined;
}

/** Problems in the utility itself, without variants, `!` or a leading `-`. */
function baseProblem(base: string, token: string): ClassTokenProblem | undefined {
  if (REMOVED_COLOUR.test(base)) {
    return { messageId: 'removedColour', variant: token };
  }

  if (SHARP.test(base)) {
    return { messageId: 'sharp', variant: token };
  }

  if (PHYSICAL.test(base)) {
    return { messageId: 'physical', variant: token };
  }

  if (PIXEL.test(base)) {
    return { messageId: 'px', variant: token };
  }

  if (base.includes('/') || (!COUNTS.test(base) && DIGIT.test(base.replaceAll(TOKEN_STEP, '')))) {
    return { messageId: 'numeric', variant: token };
  }

  return undefined;
}

function tokenProblem(token: string): ClassTokenProblem | undefined {
  if (ARBITRARY.test(token)) {
    return { messageId: 'arbitrary', variant: token };
  }

  const parts = token.split(':');
  const utility = parts.at(-1) ?? token;

  if (utility.startsWith('!') || utility.endsWith('!')) {
    return { messageId: 'important', variant: token };
  }

  const base = utility.replace(/^-/u, '');

  return (
    baseProblem(base, token) ?? motionTokenProblem(base, token) ?? forcedColourProblem(parts.slice(0, -1), base, token)
  );
}

/** The first token problem in a class string, if any. */
export function classTokenProblem(classes: string, inPrimitive: boolean): ClassTokenProblem | undefined {
  const layout = layoutVariantProblem(classes, inPrimitive);

  if (layout !== undefined) {
    return layout;
  }

  for (const token of classes.split(/\s+/u)) {
    const problem = token === '' ? undefined : tokenProblem(token);

    if (problem !== undefined) {
      return problem;
    }
  }

  return undefined;
}
