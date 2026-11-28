import { describe, expect, it } from 'vitest';

import { SkeletonWidth } from '../../feedback/skeleton/skeleton.component';
import {
  cellSkeletonWidth,
  DataCellAlign,
  DataCellDensity,
  DataCellRole,
  dataCellVariants,
  DataCellWidth,
} from './data-cell.variants';

describe(dataCellVariants, () => {
  it.each(Object.values(DataCellRole))('gives the %s role the shared comfortable padding', (role) => {
    const classes = dataCellVariants({ role, density: DataCellDensity.Comfortable });

    expect(classes).toContain('px-sm');
    expect(classes).toContain('py-sm pointer-fine:py-xs');
  });

  it('trims the padding when compact', () => {
    expect(dataCellVariants({ density: DataCellDensity.Compact })).toContain('py-3xs');
    expect(dataCellVariants({ density: DataCellDensity.Compact })).not.toContain('py-sm');
  });

  it('sizes by content unless given a width', () => {
    expect(dataCellVariants({ width: DataCellWidth.Auto })).not.toContain('w-column');
    expect(dataCellVariants({ width: DataCellWidth.Lg })).toContain('w-column-lg');
  });

  it('puts the end alignment against the end edge', () => {
    expect(dataCellVariants({ align: DataCellAlign.End })).toContain('text-end');
    expect(dataCellVariants({})).toContain('text-start');
  });

  it('styles a header quieter than a body cell', () => {
    expect(dataCellVariants({ role: DataCellRole.Header })).toContain('text-fg-muted');
    expect(dataCellVariants({ role: DataCellRole.Body })).toContain('text-fg-default');
  });
});

describe(cellSkeletonWidth, () => {
  it('follows the column width, with a medium bar for one sized by content', () => {
    expect(cellSkeletonWidth(DataCellWidth.Sm)).toBe(SkeletonWidth.Sm);
    expect(cellSkeletonWidth(DataCellWidth.Md)).toBe(SkeletonWidth.Md);
    expect(cellSkeletonWidth(DataCellWidth.Lg)).toBe(SkeletonWidth.Lg);
    expect(cellSkeletonWidth(DataCellWidth.Auto)).toBe(SkeletonWidth.Md);
  });
});
