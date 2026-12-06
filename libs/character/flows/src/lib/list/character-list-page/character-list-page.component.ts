import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoPipe } from '@jsverse/transloco';
import type { Character } from '@pioneer/character/domain';
import {
  CHARACTER_LIST_EXTRAS,
  CHARACTER_PROPERTIES,
  characterFilterCodec,
  characterFilterFields,
  CharacterFilterOptions,
  CharacterNameCell,
  CharacterPropertyId,
  firstPages,
  injectCharacterFacets,
  injectCharacterList,
  isNarrowed,
  loadingFields,
  morePages,
  orderOfSorting,
  wireCharacterFilters,
} from '@pioneer/character/feature';
import type { FieldPages } from '@pioneer/character/feature';
import { CharacterListView } from '@pioneer/character/ui';
import type { CharacterListShown } from '@pioneer/character/ui';
import { injectTranslate, Link, Page, PageBody, PageHeader, Stack } from '@pioneer/frontier';
import type { AsyncQuery, FilterCondition } from '@pioneer/frontier';
import {
  injectPropertyContext,
  injectTableView,
  PROPERTY_KINDS,
  TableDensity,
  tableFromProperties,
  tableViewColumns,
} from '@pioneer/frontier/data';
import type { PropertyDescriptor, TableViewSort } from '@pioneer/frontier/data';
import { from } from 'rxjs';

const withNameLink = (
  property: PropertyDescriptor<Character, unknown, CharacterPropertyId>,
): PropertyDescriptor<Character, unknown, CharacterPropertyId> => ({ ...property, cell: CharacterNameCell });

/** The properties as the list shows them: the name is a link to the sheet. */
const LIST_PROPERTIES: ReadonlyArray<PropertyDescriptor<Character, unknown, CharacterPropertyId>> =
  CHARACTER_PROPERTIES.map((property) =>
    property.id === CharacterPropertyId.Name ? withNameLink(property) : property,
  );

/** The columns the list shows, in order. */
const LIST_COLUMNS = Object.values(CharacterPropertyId);

/**
 * The home list: the player's characters, filtered on the server by the chip bar (level, class, ancestry) and a name
 * search, and loaded a page at a time. The chips and the words live in the address (`f` and `q`, ADR-0068), so a
 * reload or a shared link restores them; every control navigates to a new address. The page holds no markup of its own
 * for the list: `pio-character-list-view` draws what this gives it (ADR-0028).
 */
@Component({
  selector: 'pio-character-list-page',
  imports: [CharacterListView, Link, NgComponentOutlet, Page, PageBody, PageHeader, Stack, TranslocoPipe],
  templateUrl: './character-list-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterListPage {
  readonly #translate = injectTranslate();
  readonly #options = inject(CharacterFilterOptions);
  readonly #kinds = inject(PROPERTY_KINDS);
  readonly #context = injectPropertyContext();

  /** The columns, from the character properties; their headers are message keys the table translates. */
  protected readonly columns = computed(() =>
    tableFromProperties(LIST_PROPERTIES, LIST_COLUMNS, { kinds: this.#kinds, context: this.#context }).build(),
  );

  /** The chips (`f`), the words (`q`), the order (`s`) and the shown columns, in the address and on the account. */
  protected readonly view = injectTableView({
    schema: () => ({ columns: tableViewColumns(this.columns()) }),
    facets: characterFilterCodec(),
    entity: 'characters',
  });

  protected readonly Density = TableDensity;

  readonly #criteria = computed(() => ({
    filters: wireCharacterFilters(this.view.filters(), this.view.search()),
    ...orderOfSorting(this.view.sorting()),
  }));
  readonly #pages = injectCharacterList(() => this.#criteria());
  /** The infinite query behind the list, which the view loads the next pages from. */
  protected readonly pages = this.#pages;

  /** What each counted field has asked for beyond its first page of values. */
  readonly #asks = signal<FieldPages>(new Map());
  readonly #counted = injectCharacterFacets(
    () => this.#criteria(),
    () => this.#asks(),
  );

  readonly #extraLoaders = inject(CHARACTER_LIST_EXTRAS);
  readonly #extrasLoaded = Promise.all(this.#extraLoaders.map(async (load) => load()));
  /** Loaded on demand: empty in production, the sample imports in development. */
  protected readonly extras = toSignal(from(this.#extrasLoaded), { initialValue: [] });

  /** What the filter bar offers: the level, and the class and ancestry with the values the server counted. */
  protected readonly fields = computed(() => {
    const classes = this.#options.classes();
    const ancestries = this.#options.ancestries();

    return characterFilterFields({
      counted: this.#counted.data() ?? new Map(),
      conditions: this.view.filters(),
      names: {
        class: new Map(classes.map(({ value, label }) => [value, label])),
        ancestry: new Map(ancestries.map(({ value, label }) => [value, label])),
      },
      label: (key) => this.#translate()(key),
      loading: loadingFields(this.#asks(), this.#counted.isFetching()),
    });
  });

  readonly #rows = computed(
    (): ReadonlyArray<Character> => this.#pages.data()?.pages.flatMap((page) => page.items) ?? [],
  );

  /** The list once the server has answered its first page. */
  protected readonly list: AsyncQuery<CharacterListShown> = {
    data: computed(() => {
      const last = this.#pages.data()?.pages.at(-1);

      // While the next criteria loads the old pages stay up; an old empty answer must not read as the new one.
      const stale = this.#pages.isPlaceholderData() && last?.total === 0;

      return last === undefined || stale
        ? undefined
        : {
            rows: this.#rows(),
            total: last.total,
            filtered: isNarrowed(this.view.filters(), this.view.search()),
          };
    }),
    error: this.#pages.error,
    isPending: () => this.#pages.isPending(),
    isError: () => this.#pages.isError() && !this.#pages.isFetchNextPageError(),
    isFetchNextPageError: () => this.#pages.isFetchNextPageError(),
  };

  /** The chips changed: every field starts over at its first page of values. */
  protected async filter(filters: ReadonlyArray<FilterCondition>): Promise<void> {
    this.#asks.update((asks) => firstPages(asks));
    await this.view.setFilters(filters);
  }

  /** The words changed: every field starts over at its first page of values. */
  protected async search(words: string): Promise<void> {
    this.#asks.update((asks) => firstPages(asks));
    await this.view.setSearch(words);
  }

  /** A field was scrolled near its end of values: the next page of them. */
  protected moreValues(field: string): void {
    this.#asks.update((asks) => morePages(asks, field));
  }

  /** Drops every chip and the words, which restores the whole list. */
  protected async clear(): Promise<void> {
    this.#asks.update((asks) => firstPages(asks));
    await this.view.apply({ facets: '', search: '' });
  }

  /** A header was pressed: the server orders the list by it, from its first page. */
  protected async sortBy(sorting: ReadonlyArray<TableViewSort>): Promise<void> {
    await this.view.setSorting(sorting);
  }
}
