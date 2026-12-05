import type { ValueOf } from '@pioneer/shared/kernel';
import * as z from 'zod';

import type { UserId } from './identity-fields';

/** A table's entity key is a short slug (`characters`, `content-browser`): the page names it, never the user. */
export const TABLE_ENTITY_MAX_LENGTH = 64;

export const TableEntity = z
  .string()
  .regex(/^[a-z][a-z0-9-]*$/u)
  .max(TABLE_ENTITY_MAX_LENGTH)
  .brand<'TableEntity'>();

export type TableEntity = z.infer<typeof TableEntity>;

/** A column's id as the table schema declares it. */
export const TABLE_COLUMN_ID_MAX_LENGTH = 64;

export const TableColumnId = z.string().min(1).max(TABLE_COLUMN_ID_MAX_LENGTH).brand<'TableColumnId'>();

export type TableColumnId = z.infer<typeof TableColumnId>;

/** The most columns one view can list; a table has far fewer. */
export const TABLE_VIEW_COLUMNS_MAX = 64;

/** The most saved views one user keeps per table. */
export const SAVED_VIEWS_MAX = 20;

const SAVED_VIEW_NAME_MAX_LENGTH = 60;

/** The most sorted columns one saved view keeps. */
export const SAVED_VIEW_SORT_MAX = 8;

/** The longest filter text one saved view keeps: the page's own facet codec writes it, so it is opaque here. */
export const SAVED_VIEW_FACETS_MAX_LENGTH = 1000;

export const SavedViewName = z.string().trim().min(1).max(SAVED_VIEW_NAME_MAX_LENGTH).brand<'SavedViewName'>();

export type SavedViewName = z.infer<typeof SavedViewName>;

/** Row spacing of a table. */
export const TableDensity = {
  Compact: 'compact',
  Comfortable: 'comfortable',
} as const;

export type TableDensity = ValueOf<typeof TableDensity>;

export const TableDensitySchema = z.enum(TableDensity);

/** The part of a view that is a choice of layout: which columns show, in what order, how dense. */
const ViewLayout = {
  /** The visible column ids, in display order. Absent is the descriptor's default columns. */
  columns: z
    .array(TableColumnId)
    .max(TABLE_VIEW_COLUMNS_MAX)
    .refine((ids) => new Set(ids).size === ids.length)
    .optional(),
  density: TableDensitySchema.optional(),
};

/** The filters of a saved view, as the page's facet codec wrote them for the `f` of a link. */
export const SavedViewFacets = z.string().max(SAVED_VIEW_FACETS_MAX_LENGTH).brand<'SavedViewFacets'>();

export type SavedViewFacets = z.infer<typeof SavedViewFacets>;

/** One sorted column of a saved view; earlier entries win ties. */
export const SavedViewSort = z.strictObject({ column: TableColumnId, descending: z.boolean() });

export type SavedViewSort = z.output<typeof SavedViewSort>;

/**
 * A named layout. With `sort` it is a whole view, the sort and the filters (`facets`) with the columns, which a table
 * offers as a tab; without it, only a preset of columns. An empty `sort` or `facets` is a view that sorts or filters nothing.
 */
// Not strict: a row a newer build wrote still reads, and a build that does not know `sort` and `facets` drops them rather than losing every saved preference.
export const SavedView = z.object({
  name: SavedViewName,
  ...ViewLayout,
  sort: z
    .array(SavedViewSort)
    .max(SAVED_VIEW_SORT_MAX)
    .refine((sort) => new Set(sort.map((entry) => entry.column)).size === sort.length)
    .optional(),
  facets: SavedViewFacets.optional(),
});

export type SavedView = z.output<typeof SavedView>;

/**
 * One user's preferences for one table. A field is absent until chosen, and absent falls through to the
 * descriptor's default. Saved views are kept by name, at most `SAVED_VIEWS_MAX`.
 */
export const TableViewPreferences = z.strictObject({
  ...ViewLayout,
  savedViews: z
    .array(SavedView)
    .max(SAVED_VIEWS_MAX)
    .refine((views) => new Set(views.map((view) => view.name)).size === views.length)
    .optional(),
});

export type TableViewPreferences = z.output<typeof TableViewPreferences>;

/** Nothing chosen yet: what a table starts with. */
export const NO_TABLE_VIEW_PREFERENCES: TableViewPreferences = {};

/** Whose preference, for which table. */
export interface TableViewTarget {
  readonly userId: UserId;
  readonly entity: TableEntity;
}
