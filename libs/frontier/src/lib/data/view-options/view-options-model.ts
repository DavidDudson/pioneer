import type { KnownColumn } from '../table/table-parts';

/** More columns than this and the list of toggles gets a search. */
export const SEARCH_THRESHOLD = 10;

/** A column as the panel lists it, its text already translated. */
export interface ViewOptionColumn {
  readonly id: string;
  readonly label: string;
  readonly visible: boolean;
  /** Always shown: the column cannot be hidden, or it is the last one shown. */
  readonly locked: boolean;
}

/** The toggles under one heading; `heading` is `undefined` when the columns are not grouped. */
export interface ViewOptionGroup {
  readonly heading: string | undefined;
  readonly columns: ReadonlyArray<ViewOptionColumn>;
}

/** A shown column in the order list, with the moves open to it. */
export interface ViewOptionPosition {
  readonly id: string;
  readonly label: string;
  readonly canMoveUp: boolean;
  readonly canMoveDown: boolean;
}

/** A column's label in the active language: its header when that is a message key, else as it is. */
export type ColumnLabel = (column: KnownColumn) => string;

/** What `toggleGroups` needs of the language and the search box. */
export interface ToggleText {
  readonly label: ColumnLabel;
  /** A group's heading from its message key. */
  readonly heading: (key: string) => string;
  /** The heading of the columns that name no group. */
  readonly fallback: string;
  /** The search text: the columns whose label does not hold it are left out. */
  readonly query: string;
}

/** The columns by group, in schema order, the ones whose label does not contain the query left out. */
export function toggleGroups(
  known: ReadonlyArray<KnownColumn>,
  visible: ReadonlyArray<string>,
  text: ToggleText,
): ReadonlyArray<ViewOptionGroup> {
  const needle = text.query.trim().toLocaleLowerCase();
  const headed = new Set(known.map((column) => column.group)).size > 1;
  const lastShown = visible.length === 1;

  const entries = known.flatMap((column): Array<readonly [string, ViewOptionColumn]> => {
    const label = text.label(column);

    if (!label.toLocaleLowerCase().includes(needle)) {
      return [];
    }

    const shown = visible.includes(column.id);
    const heading = column.group === undefined ? text.fallback : text.heading(column.group);

    const row: ViewOptionColumn = {
      id: column.id,
      label,
      visible: shown,
      locked: !column.hideable || (shown && lastShown),
    };

    return [[heading, row]];
  });

  const groups = new Map<string, Array<ViewOptionColumn>>();

  for (const [heading, row] of entries) {
    groups.set(heading, [...(groups.get(heading) ?? []), row]);
  }

  return [...groups].map(([heading, columns]) => ({ heading: headed ? heading : undefined, columns }));
}

/** The shown columns in order, each with the moves it has. */
export function positions(
  known: ReadonlyArray<KnownColumn>,
  visible: ReadonlyArray<string>,
  label: ColumnLabel,
): ReadonlyArray<ViewOptionPosition> {
  return visible.flatMap((id, index) => {
    const column = known.find((candidate) => candidate.id === id);

    return column === undefined
      ? []
      : [{ id, label: label(column), canMoveUp: index > 0, canMoveDown: index < visible.length - 1 }];
  });
}

/** `visible` with `id` one place earlier (`-1`) or later (`1`); the same list when it is already at that end. */
export function moved(visible: ReadonlyArray<string>, id: string, step: -1 | 1): ReadonlyArray<string> {
  const from = visible.indexOf(id);
  const to = from + step;

  if (from === -1 || to < 0 || to >= visible.length) {
    return visible;
  }

  const next = [...visible];
  next.splice(from, 1);
  next.splice(to, 0, id);

  return next;
}

/** `visible` with `id` added before the first shown column that follows it in the schema, or last if none does. */
function inserted(
  known: ReadonlyArray<KnownColumn>,
  visible: ReadonlyArray<string>,
  id: string,
): ReadonlyArray<string> {
  const order = known.map((column) => column.id);
  const rank = order.indexOf(id);
  const before = visible.findIndex((shown) => order.indexOf(shown) > rank);

  return before === -1 ? [...visible, id] : [...visible.slice(0, before), id, ...visible.slice(before)];
}

/** Showing or hiding one column. */
export interface ColumnChange {
  readonly id: string;
  readonly shown: boolean;
}

/** The choice after a column is shown or hidden: a column that cannot be hidden, or the last one shown, stays. */
export function toggled(
  known: ReadonlyArray<KnownColumn>,
  visible: ReadonlyArray<string>,
  { id, shown }: ColumnChange,
): ReadonlyArray<string> {
  if (shown) {
    return visible.includes(id) ? visible : inserted(known, visible, id);
  }

  const hideable = known.find((column) => column.id === id)?.hideable === true;
  const rest = visible.filter((candidate) => candidate !== id);

  return hideable && rest.length > 0 ? rest : visible;
}

/** Every column shown, the ones already shown keeping their places. */
export function allShown(known: ReadonlyArray<KnownColumn>, visible: ReadonlyArray<string>): ReadonlyArray<string> {
  let shown = visible;

  for (const column of known) {
    shown = shown.includes(column.id) ? shown : inserted(known, shown, column.id);
  }

  return shown;
}
