import type { ValueOf } from '@pioneer/shared/kernel';
import { cva } from 'class-variance-authority';

import { figureClasses, toneVariants } from '../tokens';

export const TextVariant = {
  Display: 'display',
  Title: 'title',
  Heading: 'heading',
  Subheading: 'subheading',
  Lead: 'lead',
  Body: 'body',
  Label: 'label',
  Caption: 'caption',
  /** The app's wordmark. */
  Brand: 'brand',
} as const;

export type TextVariant = ValueOf<typeof TextVariant>;

export const FontWeight = { Regular: 'regular', Medium: 'medium', Semibold: 'semibold', Bold: 'bold' } as const;

export type FontWeight = ValueOf<typeof FontWeight>;

/** Typography shared by every text-bearing primitive. `body` sets no font role, so it takes its container's (ADR-0085). */
export const textVariants = cva('', {
  variants: {
    variant: {
      display: 'text-display font-bold tracking-tight text-balance',
      title: 'text-title font-semibold tracking-tight text-balance',
      heading: 'text-heading font-semibold text-balance',
      subheading: 'text-subheading font-semibold text-balance',
      lead: 'text-lead',
      body: 'text-body',
      label: 'text-label font-medium',
      caption: 'text-caption',
      brand: 'font-brand text-subheading',
    } satisfies Record<TextVariant, string>,
    tone: toneVariants,
    weight: {
      regular: 'font-regular',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
    } satisfies Record<FontWeight, string>,
    // An inline span ignores overflow, so it must be a box of its own to be cut off.
    truncate: { true: 'inline-block max-w-full truncate align-bottom', false: '' },
    numeric: { true: figureClasses, false: '' },
    monospace: { true: 'font-mono', false: '' },
    minWidth: { modifier: 'min-w-modifier' } satisfies Record<MinWidth, string>,
  },
  compoundVariants: [
    { variant: ['display', 'title', 'heading', 'subheading'], monospace: false, class: 'font-display' },
    { variant: ['label', 'caption'], monospace: false, class: 'font-ui' },
    { variant: 'lead', monospace: false, class: 'font-text' },
  ],
  defaultVariants: { monospace: false },
});

/** The widths a text can be given a floor of: `modifier` is the width of a signed modifier such as +10. */
export type MinWidth = 'modifier';
