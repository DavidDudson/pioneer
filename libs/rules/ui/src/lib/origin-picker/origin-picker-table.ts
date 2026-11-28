import type { LocaleFormat } from '@pioneer/frontier';
import type { PickerSort, TableColumn } from '@pioneer/frontier/data';
import type { MessageParams } from '@pioneer/shared/kernel';

import { ATTRIBUTE_MESSAGES } from '../attributes/attributes-messages';
import { SIZE_MESSAGES } from '../build-summary/build-summary-messages';
import type { Chip } from '../picker-cells/chip-list/chip-list.component';
import { OriginTableSchema } from '../picker-cells/origin-table-schema';
import { OriginPickerMessage } from './origin-picker-messages';
import { OriginPickerColumn } from './origin-picker-row';
import type { AncestryPickerRow, BackgroundPickerRow, HeritagePickerRow } from './origin-picker-row';

/** Reads a message key in the active language. */
export type Say = (key: string, params?: MessageParams) => string;

/** What a row needs to be picked, searched and sorted by name. */
export interface NamedRow {
  readonly id: string;
  readonly name: string;
  readonly disabledReason: string | undefined;
}

export const originRowValue = (row: NamedRow): string => row.id;
export const originRowLabel = (row: NamedRow): string => row.name;
export const originRowDisabled = (row: NamedRow): string | undefined => row.disabledReason;

export const chips = (labels: ReadonlyArray<string>): ReadonlyArray<Chip> => labels.map((label): Chip => ({ label }));

/** The name column every origin picker starts with. */
function withName<TRow extends NamedRow>(schema: OriginTableSchema<TRow>): OriginTableSchema<TRow> {
  return schema.addText({
    id: OriginPickerColumn.Name,
    header: OriginPickerMessage.Name,
    value: (row) => row.name,
    width: 'md',
  });
}

/** What an ancestry is: its name, hit points, size and speed. */
function bodyColumns(say: Say): OriginTableSchema<AncestryPickerRow> {
  return withName(new OriginTableSchema<AncestryPickerRow>())
    .addFacts({
      id: OriginPickerColumn.HitPoints,
      header: OriginPickerMessage.HitPoints,
      value: (row) => chips([say(OriginPickerMessage.HitPointsValue, { value: row.hitPoints })]),
      width: 'sm',
    })
    .addFacts({
      id: 'size',
      header: OriginPickerMessage.Size,
      sortable: false,
      value: (row) => chips([say(SIZE_MESSAGES[row.size])]),
      width: 'sm',
    })
    .addFacts({
      id: OriginPickerColumn.Speed,
      header: OriginPickerMessage.Speed,
      value: (row) => chips([say(OriginPickerMessage.SpeedValue, { value: row.speed })]),
      width: 'sm',
    });
}

/** What an ancestry gives and costs, then where it comes from. */
function givesColumns(schema: OriginTableSchema<AncestryPickerRow>, say: Say): OriginTableSchema<AncestryPickerRow> {
  return schema
    .addBoosts({
      id: 'boosts',
      header: OriginPickerMessage.Boosts,
      sortable: false,
      value: (row) => row.boosts,
      width: 'md',
    })
    .addFacts({
      id: 'flaws',
      header: OriginPickerMessage.Flaws,
      sortable: false,
      value: (row) => chips(row.flaws.map((flaw) => say(ATTRIBUTE_MESSAGES[flaw]))),
      width: 'sm',
    })
    .addFacts({
      id: 'languages',
      header: OriginPickerMessage.Languages,
      sortable: false,
      value: (row) => chips(row.languages),
      width: 'md',
    })
    .addTraits({
      id: 'traits',
      header: OriginPickerMessage.Traits,
      sortable: false,
      value: (row) => row.traits,
      width: 'md',
    })
    .addSource({
      id: 'source',
      header: OriginPickerMessage.Source,
      sortable: false,
      value: (row) => row.sources,
      width: 'md',
    });
}

/** The columns of an ancestry picker: what a member is, then what it gives and costs, then where it comes from. */
export function ancestryPickerColumns(say: Say): ReadonlyArray<TableColumn<AncestryPickerRow>> {
  return givesColumns(bodyColumns(say), say).build();
}

/** The columns of a heritage picker: its ancestry, what it does and what it grants. */
export function heritagePickerColumns(say: Say): ReadonlyArray<TableColumn<HeritagePickerRow>> {
  return withName(new OriginTableSchema<HeritagePickerRow>())
    .addFacts({
      id: 'ancestry',
      header: OriginPickerMessage.Ancestry,
      sortable: false,
      value: (row) => chips([row.ancestry ?? say(OriginPickerMessage.Versatile)]),
      width: 'sm',
    })
    .addSummary({
      id: 'summary',
      header: OriginPickerMessage.Summary,
      sortable: false,
      value: (row) => row.summary,
      width: 'lg',
    })
    .addFacts({
      id: 'grants',
      header: OriginPickerMessage.Grants,
      sortable: false,
      value: (row) => chips(row.grants),
      width: 'md',
    })
    .addSource({
      id: 'source',
      header: OriginPickerMessage.Source,
      sortable: false,
      value: (row) => row.sources,
      width: 'md',
    })
    .build();
}

/** The columns of a background picker: its boosts, the skill and Lore it trains, and the feat it grants. */
export function backgroundPickerColumns(): ReadonlyArray<TableColumn<BackgroundPickerRow>> {
  return withName(new OriginTableSchema<BackgroundPickerRow>())
    .addBoosts({
      id: 'boosts',
      header: OriginPickerMessage.Boosts,
      sortable: false,
      value: (row) => row.boosts,
      width: 'md',
    })
    .addFacts({
      id: 'skill',
      header: OriginPickerMessage.Skill,
      sortable: false,
      value: (row) => chips(row.skills),
      width: 'sm',
    })
    .addFacts({
      id: 'lore',
      header: OriginPickerMessage.Lore,
      sortable: false,
      value: (row) => chips(row.lores),
      width: 'sm',
    })
    .addFacts({
      id: 'feat',
      header: OriginPickerMessage.Feat,
      sortable: false,
      value: (row) => chips(row.feats),
      width: 'md',
    })
    .addFacts({
      id: 'notes',
      header: OriginPickerMessage.Notes,
      sortable: false,
      value: (row) => chips(row.note === undefined ? [] : [row.note]),
      width: 'md',
    })
    .addSource({
      id: 'source',
      header: OriginPickerMessage.Source,
      sortable: false,
      value: (row) => row.sources,
      width: 'md',
    })
    .build();
}

/** How an ancestry orders by a column: its hit points or speed, then name. */
function ancestryOrder(left: AncestryPickerRow, right: AncestryPickerRow, sort: PickerSort): number {
  if (sort.column === OriginPickerColumn.HitPoints) {
    return left.hitPoints - right.hitPoints;
  }

  if (sort.column === OriginPickerColumn.Speed) {
    return left.speed - right.speed;
  }

  return 0;
}

/** A column sort, with the language to compare in. */
export interface FormattedSort extends PickerSort {
  readonly format: LocaleFormat;
}

/** How shown rows are ordered: the sort asked for, if any, and the language to compare in. */
interface ShownView {
  readonly sort: PickerSort | undefined;
  readonly format: LocaleFormat;
}

/** The rows whose name holds `query`, in the order asked for; unsorted, in the order given. */
export type ShownRows<TRow> = (rows: ReadonlyArray<TRow>, query: string, view: ShownView) => ReadonlyArray<TRow>;

/** Rows searched by name and sorted by `compare`, then by name. */
export function shownBy<TRow extends NamedRow>(
  compare: (left: TRow, right: TRow, sort: FormattedSort) => number,
): ShownRows<TRow> {
  return (rows, query, { sort, format }) => {
    const needle = query.trim().toLocaleLowerCase();
    const matching = rows.filter((row) => row.name.toLocaleLowerCase().includes(needle));

    if (sort === undefined) {
      return matching;
    }

    const formatted: FormattedSort = { ...sort, format };

    return matching.toSorted((left, right) => {
      const order = compare(left, right, formatted) || format.compareNames(left.name, right.name);

      return sort.descending ? -order : order;
    });
  };
}

/** The ancestries whose name holds `query`, by name, hit points or speed when asked. */
export const shownAncestryRows: ShownRows<AncestryPickerRow> = shownBy(ancestryOrder);

/** The heritages whose name holds `query`, by name when asked. */
export const shownHeritageRows: ShownRows<HeritagePickerRow> = shownBy(() => 0);

/** The backgrounds whose name holds `query`, by name when asked. */
export const shownBackgroundRows: ShownRows<BackgroundPickerRow> = shownBy(() => 0);
