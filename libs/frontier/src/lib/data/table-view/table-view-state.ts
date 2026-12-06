import { computed, inject } from '@angular/core';
import type { Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import type { Params } from '@angular/router';

import type { FilterCondition } from '../../controls/filter-bar/filter-bar.types';
import { decodeTableView, encodeTableView } from './table-view';
import { TableViewKey } from './table-view-keys';
import { TableViewStore } from './table-view-store';
import type { StoredDensity, StoredPreset, StoredTableView } from './table-view-store';
import type { TableView, TableViewSchema, TableViewSort } from './table-view.types';

/** Maps the filter bar's conditions to and from the `f` segment, by the page's facet codec. */
export interface FacetTextCodec {
  readonly encode: (filters: ReadonlyArray<FilterCondition>) => string;
  readonly decode: (text: string) => ReadonlyArray<FilterCondition>;
}

/** A saved preset as a table offers it: a name and the ordered ids of the columns it shows here (none for another kind of table). */
export interface ViewPreset {
  readonly name: string;
  readonly columns: ReadonlyArray<string>;
}

/**
 * A saved view as the table offers it, a tab: its name and the query params (`c`, `s` and `f`, ADR-0068) a link to it
 * carries. The columns are `undefined` for the table's default, and only the ones this schema knows.
 */
export interface SavedViewTab {
  readonly name: string;
  readonly columns: ReadonlyArray<string> | undefined;
  readonly params: Params;
}

export interface TableViewOptions {
  /** Or a function of signals, for a table whose columns change with the page (a kind picked). */
  readonly schema: TableViewSchema | (() => TableViewSchema);
  /** Without one, the bar's filters are not kept in the URL. */
  readonly facets?: FacetTextCodec;
  /**
   * Names the table for the account's stored view (`characters`). With it, the columns and density follow
   * the URL's `c`, then what the account stored, then the table's defaults, and a change is stored as it is made.
   */
  readonly entity?: string;
}

export interface ApplyOptions {
  /** Replace the history entry instead of pushing one. */
  readonly replaceUrl?: boolean;
  /** The page's own params to write in the same navigation. */
  readonly params?: Params;
}

const TABLE_KEYS: ReadonlyArray<string> = Object.values(TableViewKey);
const NO_FILTERS: ReadonlyArray<FilterCondition> = [];

/** Every table key, the ones the view leaves out as `undefined`, which the router removes from the URL. */
function paramsFor(view: TableView, schema: TableViewSchema): Params {
  const written = encodeTableView(view, schema);

  return Object.fromEntries(TABLE_KEYS.map((key) => [key, written[key]]));
}

/**
 * A table's view held in the URL's query string. Bind it with one-way inputs and the matching outputs:
 *
 * ```html
 * <fr-filter-bar [fields]="fields" [value]="view.filters()" (valueChange)="view.setFilters($event)" />
 * <fr-table [sorting]="view.sorting()" (sortingChange)="view.setSorting($event)"
 *           [visibleColumns]="view.visible()" (visibleColumnsChange)="view.setVisible($event)" … />
 * ```
 *
 * Changes navigate on the current route and leave the page's other params alone. Typing in a search box replaces
 * the history entry instead of pushing one, so Back leaves the page and not each keystroke.
 */
export class TableViewState {
  readonly #router = inject(Router);
  readonly #route = inject(ActivatedRoute);
  readonly #schema: () => TableViewSchema;
  readonly #facets: FacetTextCodec | undefined;
  readonly #entity: string | undefined;
  readonly #store = inject(TableViewStore, { optional: true });
  readonly #query = toSignal(this.#route.queryParams, { initialValue: this.#route.snapshot.queryParams });

  /** The view the URL holds right now. */
  public readonly view: Signal<TableView>;
  public readonly sorting: Signal<ReadonlyArray<TableViewSort>>;
  /** The shown column ids, in order; `undefined` is the table's default columns. */
  public readonly visible: Signal<ReadonlyArray<string> | undefined>;
  /** The density the account stored; `undefined` is the table's default. */
  public readonly density: Signal<StoredDensity | undefined>;
  /** The account's presets for this table, each with only the columns this schema knows. */
  public readonly presets: Signal<ReadonlyArray<ViewPreset>>;
  /** The account's saved views for this table, which carry a sort and filters with the columns: the tabs. */
  public readonly views = computed(() => this.#knownViews());
  /** The name of the saved view the URL shows right now (its `c`, `s` and `f`); `undefined` when it shows none. */
  public readonly currentView = computed(() => this.#currentView());
  /** The names of every saved view and preset: they share one list and one limit. */
  public readonly savedNames = computed(() => (this.#stored().savedViews ?? []).map((saved) => saved.name));
  public readonly filters: Signal<ReadonlyArray<FilterCondition>>;
  public readonly search: Signal<string>;
  /** `undefined` is the table's default page size. */
  public readonly pageSize: Signal<number | undefined>;

  public constructor(options: TableViewOptions) {
    const { schema } = options;
    this.#schema = 'columns' in schema ? (): TableViewSchema => schema : schema;
    this.#facets = options.facets;
    this.#entity = options.entity;
    this.view = computed(() => decodeTableView(this.#query(), this.#schema()));
    this.sorting = computed(() => this.view().sort ?? []);
    this.visible = computed(() => this.view().visible ?? this.#storedVisible());
    this.density = computed(() => this.#stored().density);
    this.presets = computed(() => this.#knownPresets());
    this.filters = computed(() => this.#decodeFilters(this.view().facets));
    this.search = computed(() => this.view().search ?? '');
    this.pageSize = computed(() => this.view().pageSize);
  }

  public async setSorting(sorting: ReadonlyArray<TableViewSort>): Promise<void> {
    await this.apply({ sort: sorting });
  }

  public async setVisible(visible: ReadonlyArray<string> | undefined): Promise<void> {
    await this.apply({ visible });
    await this.#storeColumns(visible);
  }

  /** Stores the density. It is not part of a shared link, so it never reaches the URL. */
  public async setDensity(density: StoredDensity | undefined): Promise<void> {
    await this.#update((current) => ({ ...current, density }));
  }

  /** Saves `columns` as the preset `name`, replacing a preset of that name. Stored with the account, never in a link. */
  public async savePreset(name: string, columns: ReadonlyArray<string>): Promise<void> {
    await this.#update((current) => ({
      ...current,
      savedViews: [...(current.savedViews ?? []).filter((preset) => preset.name !== name), { name, columns }],
    }));
  }

  /**
   * Saves what the table shows now, the columns, the sort and the filters, as the view `name`, replacing a view or
   * preset of that name. Stored with the account. The search words are not part of a view.
   */
  public async saveView(name: string): Promise<void> {
    const entry: StoredPreset = {
      name,
      columns: this.visible(),
      sort: this.sorting(),
      facets: this.view().facets ?? '',
    };

    await this.#update((current) => ({
      ...current,
      savedViews: [...(current.savedViews ?? []).filter((saved) => saved.name !== name), entry],
    }));
  }

  /** Stores a saved view's columns as the ones the account shows, once a link to the view has been followed. */
  public async useView(name: string): Promise<void> {
    const found = this.views().find((view) => view.name === name);

    if (found !== undefined) {
      await this.#storeColumns(found.columns);
    }
  }

  public async removeView(name: string): Promise<void> {
    await this.removePreset(name);
  }

  public async removePreset(name: string): Promise<void> {
    await this.#update((current) => ({
      ...current,
      savedViews: current.savedViews?.filter((preset) => preset.name !== name),
    }));
  }

  public async setFilters(filters: ReadonlyArray<FilterCondition>): Promise<void> {
    await this.apply({ facets: this.#facets?.encode(filters) });
  }

  public async setPageSize(pageSize: number | undefined): Promise<void> {
    await this.apply({ pageSize });
  }

  /** The search text as typed: replaces the history entry. */
  public async setSearch(search: string): Promise<void> {
    await this.apply({ search }, { replaceUrl: true });
  }

  /** What the account stored for this table, or nothing without an `entity` or a store. */
  #stored(): StoredTableView {
    return this.#entity === undefined ? {} : (this.#store?.stored(this.#entity) ?? {});
  }

  #knownPresets(): ReadonlyArray<ViewPreset> {
    const known = new Set(this.#schema().columns.map((column) => column.id));

    // A preset of another kind of this table has no column here: it stays listed, so it counts and can be removed.
    return (this.#stored().savedViews ?? [])
      .filter((preset) => preset.sort === undefined)
      .map((preset: StoredPreset) => ({
        name: preset.name,
        columns: [...new Set(preset.columns?.filter((id) => known.has(id)))],
      }));
  }

  #knownViews(): ReadonlyArray<SavedViewTab> {
    const schema = this.#schema();
    const known = new Set(schema.columns.map((column) => column.id));

    return (this.#stored().savedViews ?? []).flatMap((saved): Array<SavedViewTab> => {
      if (saved.sort === undefined) {
        return [];
      }

      const shown = [...new Set(saved.columns?.filter((id) => known.has(id)))];
      const columns = shown.length === 0 ? undefined : shown;
      const sort = saved.sort.filter((entry) => known.has(entry.column));
      const facets = saved.facets === undefined || saved.facets === '' ? undefined : saved.facets;

      return [
        { name: saved.name, columns, params: { ...encodeTableView({ sort, visible: columns, facets }, schema) } },
      ];
    });
  }

  #currentView(): string | undefined {
    const schema = this.#schema();
    const now = encodeTableView({ sort: this.sorting(), visible: this.visible(), facets: this.view().facets }, schema);

    return this.views().find((view) => TABLE_KEYS.every((key) => view.params[key] === now[key]))?.name;
  }

  /** The stored visible columns, in the order stored, without the ones this schema does not know. */
  #storedVisible(): ReadonlyArray<string> | undefined {
    const { columns } = this.#stored();
    const known = new Set(this.#schema().columns.map((column) => column.id));
    const visible = [...new Set(columns?.filter((id) => known.has(id)))];

    // Stored for another kind of this table (other columns): nothing here to apply, so the default shows.
    return visible.length === 0 ? undefined : visible;
  }

  /**
   * Stores the visible columns in their order once the user changes them. Stored ids this schema does not know
   * belong to another kind of the table and are kept after them.
   */
  async #storeColumns(visible: ReadonlyArray<string> | undefined): Promise<void> {
    await this.#update((current) => ({
      ...current,
      columns: this.#columnsAfter(current, visible),
    }));
  }

  /** The ids to keep with the shown ones, or just the ones this schema does not know when the default is chosen. */
  #columnsAfter(
    current: StoredTableView,
    visible: ReadonlyArray<string> | undefined,
  ): ReadonlyArray<string> | undefined {
    const known = new Set(this.#schema().columns.map((column) => column.id));
    const others = (current.columns ?? []).filter((id) => !known.has(id));
    const kept = [...(visible ?? []), ...others];

    return kept.length === 0 ? undefined : kept;
  }

  async #update(change: (current: StoredTableView) => StoredTableView): Promise<void> {
    if (this.#entity !== undefined) {
      await this.#store?.update(this.#entity, change);
    }
  }

  #decodeFilters(text: string | undefined): ReadonlyArray<FilterCondition> {
    return text === undefined || this.#facets === undefined ? NO_FILTERS : this.#facets.decode(text);
  }

  /**
   * Changes several parts of the view in one navigation, and the page's own params with them (`params`, where
   * `undefined` removes one). The setters are this with one part.
   */
  public async apply(patch: Partial<TableView>, options: ApplyOptions = {}): Promise<void> {
    const next: TableView = { ...this.view(), ...patch };
    await this.#router.navigate([], {
      relativeTo: this.#route,
      queryParams: { ...options.params, ...paramsFor(next, this.#schema()) },
      queryParamsHandling: 'merge',
      replaceUrl: options.replaceUrl ?? false,
    });
  }
}

/** Holds a table's view in the current route's query string. Call in an injection context (a field initialiser). */
export function injectTableView(options: TableViewOptions): TableViewState {
  return new TableViewState(options);
}
