import type { Column, RowData } from '@tanstack/angular-table';

import type { TableFeatureSet } from '../table-features';
import { HeaderMenuAction } from './header-menu.component';
import type { HeaderMenuEntry } from './header-menu.component';

/** What a column header's menu needs besides the column. */
interface HeaderMenuContext {
  /** The column is `hideable` and not the last one shown. */
  readonly canHide: boolean;
  readonly translate: (key: string) => string;
}

type MenuColumn<TData extends RowData> = Column<TableFeatureSet, TData>;

function sortEntries<TData extends RowData>(
  column: MenuColumn<TData>,
  translate: (key: string) => string,
): ReadonlyArray<HeaderMenuEntry> {
  if (!column.getCanSort()) {
    return [];
  }

  const sorted = column.getIsSorted();

  return [
    {
      action: HeaderMenuAction.SortAscending,
      label: translate('frontier.table.menu.sortAscending'),
      disabled: sorted === 'asc',
    },
    {
      action: HeaderMenuAction.SortDescending,
      label: translate('frontier.table.menu.sortDescending'),
      disabled: sorted === 'desc',
    },
    {
      action: HeaderMenuAction.ClearSort,
      label: translate('frontier.table.menu.clearSort'),
      disabled: sorted === false,
    },
  ];
}

/** The entries a column's menu offers: sorting if it sorts, hiding if it can, a filter if it is filterable. */
export function headerMenuEntries<TData extends RowData>(
  column: MenuColumn<TData>,
  { canHide, translate }: HeaderMenuContext,
): ReadonlyArray<HeaderMenuEntry> {
  const hiding: ReadonlyArray<HeaderMenuEntry> = canHide
    ? [{ action: HeaderMenuAction.Hide, label: translate('frontier.table.menu.hide'), disabled: false }]
    : [];

  const filtering: ReadonlyArray<HeaderMenuEntry> =
    column.columnDef.meta?.filterable === true
      ? [{ action: HeaderMenuAction.AddFilter, label: translate('frontier.table.menu.addFilter'), disabled: false }]
      : [];

  return [...sortEntries(column, translate), ...hiding, ...filtering];
}
