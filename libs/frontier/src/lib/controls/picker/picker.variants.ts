import { cva } from 'class-variance-authority';

import { elevationVariants } from '../../tokens';
import { forcedOptionClasses } from '../control.variants';

/** Inline: in the page flow below the trigger, never an overlay: on a phone it pushes content down instead of covering it. */
export const pickerPanelClasses = cva(`block border ${elevationVariants.overlay}`)();
export const pickerSearchClasses = cva('block border-b border-line-subtle p-xs')();

/** Scrolls both ways, so a wide table moves inside the panel and never the page. */
export const pickerScrollerVariants = cva('block overflow-auto', {
  variants: {
    // In a modal it takes the height that is left, under the search box.
    fill: { true: 'min-h-none flex-1', false: 'max-h-picker' },
  },
  defaultVariants: { fill: false },
});

/** The grid's host: a block inline; in a modal a column that takes the height left, so only the rows scroll. */
export const pickerGridHostVariants = cva('', {
  variants: { fill: { true: 'flex min-h-none flex-1 flex-col', false: 'block' } },
  defaultVariants: { fill: false },
});

/** The table, search box and header in a modal: a column that gives the table the height the dialog has. */
export const pickerModalBodyClasses = cva('flex min-h-none flex-1 flex-col')();
export const pickerGridClasses = cva('block w-full')();

/** Sticks to the top of the scroller, and scrolls sideways with the body. */
export const pickerHeaderRowClasses = cva(
  `sticky top-none z-sticky flex w-max min-w-full border-b ${elevationVariants.overlay}`,
)();

/** The rows' box: as tall as all the rows together, so the scroll bar is true; rows place themselves inside it. */
export const pickerBodyClasses = cva('relative block w-max min-w-full')();

/** The picker's part of a body cell: it is a block, and the row's highlight and picked state are on its cells, which is where the grid puts them. */
export const pickerCellClasses = cva([
  'block',
  'aria-selected:bg-accent-subtle aria-selected:text-accent-fg highlighted:bg-surface-sunken',
  'aria-disabled:cursor-not-allowed aria-disabled:text-fg-subtle',
  forcedOptionClasses,
])();

/** The picker's part of a column header: a flex row of the label and its sort button, so alignment is by `justify`. */
export const pickerHeaderCellVariants = cva('flex shrink-0 items-center', {
  variants: { align: { start: 'justify-start', end: 'justify-end' } },
  defaultVariants: { align: 'start' },
});

/** Why a row can't be picked, under its first cell's content. */
export const pickerDisabledReasonClasses = cva('block text-caption text-fg-subtle')();
