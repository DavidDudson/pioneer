import type { ValueOf } from '@pioneer/shared/kernel';
import { cva } from 'class-variance-authority';

import { SkeletonWidth } from '../../feedback/skeleton/skeleton.component';
import { Size } from '../../tokens';

/** What a data cell is: a body cell, a column header, or a field of a card. */
export const DataCellRole = { Body: 'body', Header: 'header', Card: 'card' } as const;

export type DataCellRole = ValueOf<typeof DataCellRole>;

/** How tall a cell is. Comfortable is the touch size, which a fine pointer trims. */
export const DataCellDensity = { Comfortable: 'comfortable', Compact: 'compact' } as const;

export type DataCellDensity = ValueOf<typeof DataCellDensity>;

/** `auto` sizes by content, as `fr-table` does; the others set a width, as `fr-picker` does. */
export const DataCellWidth = { Auto: 'auto', Sm: Size.Sm, Md: Size.Md, Lg: Size.Lg } as const;

export type DataCellWidth = ValueOf<typeof DataCellWidth>;

/** Which edge the content sits against: numbers line up on the end. */
export const DataCellAlign = { Start: 'start', End: 'end' } as const;

export type DataCellAlign = ValueOf<typeof DataCellAlign>;

/**
 * The one set of classes for a data cell, so a table, a picker and a card give a value the same padding and type.
 * Container-specific parts (a table's border and pin, a picker's selected state) are added by the container.
 */
export const dataCellVariants = cva('px-sm', {
  variants: {
    role: {
      body: 'font-ui text-body text-fg-default',
      header: 'font-ui text-label font-medium text-fg-muted',
      card: 'font-ui text-body text-fg-default',
    } satisfies Record<DataCellRole, string>,
    density: {
      comfortable: 'py-sm pointer-fine:py-xs',
      compact: 'py-3xs',
    } satisfies Record<DataCellDensity, string>,
    width: {
      auto: '',
      sm: 'w-column-sm shrink-0',
      md: 'w-column-md shrink-0',
      lg: 'w-column-lg shrink-0',
    } satisfies Record<DataCellWidth, string>,
    align: {
      start: 'text-start',
      end: 'text-end',
    } satisfies Record<DataCellAlign, string>,
  },
  defaultVariants: { role: 'body', density: 'comfortable', width: 'auto', align: 'start' },
});

const SKELETON_WIDTHS = {
  auto: SkeletonWidth.Md,
  sm: SkeletonWidth.Sm,
  md: SkeletonWidth.Md,
  lg: SkeletonWidth.Lg,
} satisfies Record<DataCellWidth, SkeletonWidth>;

/** The skeleton bar that stands in for a cell of this width, so a loading table keeps its columns' proportions. */
export function cellSkeletonWidth(width: DataCellWidth): SkeletonWidth {
  return SKELETON_WIDTHS[width];
}
