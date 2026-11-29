import { listOf, listText } from './table-view-text';
import type { TableViewColumn } from './table-view.types';

/** The ids shown when nothing was chosen: every column not hidden by default, in schema order. */
function defaultVisibleIds(columns: ReadonlyArray<TableViewColumn>): ReadonlyArray<string> {
  return columns
    .values()
    .filter((column) => column.defaultHidden !== true)
    .map((column) => column.id)
    .toArray();
}

/**
 * `name,lvl,src`: the codes of the visible columns, in the order they are shown. The table's default columns in
 * schema order are the default view, so they write nothing. Ids without a code are left out.
 */
export function columnsText(visible: ReadonlyArray<string>, columns: ReadonlyArray<TableViewColumn>): string {
  const defaults = defaultVisibleIds(columns);

  if (visible.length === defaults.length && visible.every((id, index) => defaults[index] === id)) {
    return '';
  }

  const codes = new Map(columns.map((column) => [column.id, column.code]));

  return listText(visible.flatMap((id) => codes.get(id) ?? []));
}

/**
 * The ids of the visible columns the text lists, in its order. Unknown codes and repeats are dropped. A list with a
 * `-` or `~` mark is the older diff format and reads as no choice, which is the defaults.
 */
export function visibleOf(text: string, columns: ReadonlyArray<TableViewColumn>): ReadonlyArray<string> | undefined {
  const codes = listOf(text);

  if (codes.some((code) => code.startsWith('-') || code.startsWith('~'))) {
    return undefined;
  }

  const ids = new Map(columns.map((column) => [column.code, column.id]));
  const visible = new Set(codes.flatMap((code) => ids.get(code) ?? []));

  return visible.size === 0 ? undefined : [...visible];
}
