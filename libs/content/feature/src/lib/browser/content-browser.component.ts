// oxlint-disable import/max-dependencies -- the rule elements now import from their own library beside the sdk, one more module than before the split
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
} from '@angular/core';
import type { Signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { ContentBrowserView, EMPTY_BROWSER_STATE } from '@pioneer/content/ui';
import type {
  BrowseCreature,
  BrowseRow,
  ContentBrowserEntry,
  ContentBrowserList,
  ContentBrowserState,
  ContentBrowserTier,
} from '@pioneer/content/ui';
import { LocaleFormat } from '@pioneer/frontier';
import type { AsyncQuery, FilterSearch, SelectOption } from '@pioneer/frontier';
import { TableDensity } from '@pioneer/frontier/data';
import type { TableColumn, TableViewSort } from '@pioneer/frontier/data';
import type { ContentEntry, CreatureData } from '@pioneer/rules/rule-elements';
import { ContentKind } from '@pioneer/rules/sdk';
import type { ContentLicense, PackId } from '@pioneer/rules/sdk';
import { ENTRY_PREVIEWS, entryTarget, RARITY_TONES, RICH_TEXT_LINKS, SIZE_MESSAGES } from '@pioneer/rules/ui';
import type { Chip, EntryPreview, EntryPreviews, RichTextLinks } from '@pioneer/rules/ui';

import { injectEntryDescription } from '../entry/entry-description';
import {
  entryCard,
  entryIndex,
  entryLinks,
  entryPreviews,
  findEntry,
  registryEntries,
  traitLabel,
  traitNamesOf,
} from '../entry/entry-lookup';
import { browseSources, storeLinksOf } from '../entry/entry-sources';
import { ROLE_MESSAGES, SIZE_ORDER } from './browse-creature';
import { filterFields } from './browse-fields';
import type { CountedValues } from './browse-fields';
import { BROWSE_KINDS, browseFeat, browseItem, facetsOf, isBrowseKind, KIND_MESSAGES } from './browse-kinds';
import type { BrowseKind } from './browse-kinds';
import { isLegacyEntry, packLicenses, replacedBy, replacementsOf } from './browse-legacy';
import { injectBrowseColumns, injectMessagesChanged, provideBrowseKinds } from './browse-messages';
import { injectBrowseRegistry } from './browse-registry';
import { searchFromQuery } from './browse-search';
import { injectBrowseFacets, injectBrowseList } from './browse-server';
import type { BrowseCriteria, FieldAsk } from './browse-server';
import { kindsToLoad, listedKinds, refOf, withKnownFilters } from './browse-state';
import { sortsOnServer, wireFilters, wireSort } from './browse-wire';

/** A column the database cannot order the list by is not sortable: the list is paged, so a sort would cover one page. */
function sortableOnServer(column: TableColumn<BrowseRow>): TableColumn<BrowseRow> {
  return column.id !== undefined && sortsOnServer(column.id) ? column : { ...column, enableSorting: false };
}

function serverSorted(
  columns: Signal<ReadonlyArray<TableColumn<BrowseRow>>>,
): Signal<ReadonlyArray<TableColumn<BrowseRow>>> {
  return computed(() => columns().map((column) => sortableOnServer(column)));
}

/** The licences before any pack has loaded. */
const NO_LICENSES: ReadonlyMap<PackId, ContentLicense> = new Map();

/**
 * The content browser (#955), embeddable at three tiers (`preview`, `panel`, `page`) over one `state`. It loads the
 * kinds the state needs from the cached mechanics bundles (names, filters and descriptions come from the same
 * bundles at every tier), derives the list and the picked entry, and hands them to `pio-content-browser-view`, which
 * only draws them and writes every change back to `state`. The page tier's host keeps the state in the URL.
 */
@Component({
  selector: 'pio-content-browser',
  imports: [ContentBrowserView],
  templateUrl: './content-browser.component.html',
  providers: [
    provideBrowseKinds(),
    { provide: RICH_TEXT_LINKS, useFactory: (): RichTextLinks => inject(ContentBrowser).links },
    { provide: ENTRY_PREVIEWS, useFactory: (): EntryPreviews => inject(ContentBrowser).previews },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContentBrowser {
  readonly #i18n = inject(TranslocoService);
  readonly #format = inject(LocaleFormat);
  readonly #changed = injectMessagesChanged();

  public readonly tier = input.required<ContentBrowserTier>();
  /**
   * Everything the browser is showing. The container reads it and writes every change back. Until a host gives one it
   * shows the default list and loads nothing: a host sets its inputs after the container is made.
   */
  public readonly state = input<ContentBrowserState | undefined>(undefined);
  /** The state after a change made in the browser. A host that holds the value sets it back. */
  public readonly stateChange = output<ContentBrowserState>();
  /** The table's sort and shown columns, which only the page tier has. */
  public readonly sorting = model<ReadonlyArray<TableViewSort>>([]);
  public readonly visible = model<ReadonlyArray<string> | undefined>(undefined);
  /** The table's row spacing, which only the page tier has. */
  public readonly density = model<TableDensity>(TableDensity.Comfortable);

  /** The host's state, or what the browser last wrote if the host has not set it back yet. */
  readonly #written = linkedSignal<ContentBrowserState | undefined>(() => this.state());
  readonly #current = computed(() => this.#written() ?? EMPTY_BROWSER_STATE);
  readonly #kinds: Signal<ReadonlyArray<BrowseKind>> = computed(() => listedKinds(this.#current().kinds));
  readonly #facets = computed(() => facetsOf(this.#kinds()));

  protected readonly kindOptions: Signal<ReadonlyArray<SelectOption<BrowseKind>>> = computed(() => {
    this.#changed();

    return BROWSE_KINDS.map((kind) => ({ value: kind, label: this.#i18n.translate(KIND_MESSAGES[kind]) }));
  });
  /** The kinds the state is listing, which the chips show picked; a state naming none lists the default. */
  protected readonly shownState: Signal<ContentBrowserState> = computed(() => ({
    ...this.#current(),
    kinds: this.#kinds(),
  }));

  protected readonly registry = injectBrowseRegistry(() =>
    this.#written() === undefined ? undefined : kindsToLoad(this.#current()),
  );
  /** The remaster entries that replace each legacy one, from every entry the registry holds. */
  readonly #replacements = computed(() => {
    const registry = this.registry.data();

    return replacementsOf(registry === undefined ? [] : registryEntries(registry));
  });

  /** The name of each trait loaded, so a trait chip says its name rather than its slug. */
  readonly #traitNames = computed(() => {
    const registry = this.registry.data();

    return traitNamesOf(registry === undefined ? [] : registryEntries(registry));
  });

  /** The licence of each pack loaded, which says which entries are legacy. */
  readonly #licenses = computed(() => {
    const registry = this.registry.data();

    return registry === undefined ? NO_LICENSES : packLicenses(registry);
  });

  readonly #words = computed(() => searchFromQuery(this.#current().query));
  /** What the server lists and counts: the kinds, the words and the chips, as the wire has them. */
  readonly #criteria: Signal<BrowseCriteria | undefined> = computed(() =>
    this.#written() === undefined
      ? undefined
      : { kinds: this.#kinds(), query: this.#words(), filters: wireFilters(this.#current().filters) },
  );
  protected readonly columns = serverSorted(injectBrowseColumns(() => this.#kinds()));
  readonly #list = injectBrowseList(
    () => this.#criteria(),
    () => wireSort(this.sorting()),
  );

  /** What each filter field has asked for beyond its first page of values: the words searched and the pages. */
  readonly #asks = signal<ReadonlyMap<string, FieldAsk>>(new Map());
  readonly #counted = injectBrowseFacets(
    this.#facets,
    () => this.#criteria(),
    () => this.#asks(),
  );

  readonly #entries: Signal<ReadonlyArray<ContentEntry>> = computed(
    () => this.#list.data()?.pages.flatMap((page) => page.entries) ?? [],
  );
  readonly #total = computed(() => this.#list.data()?.pages.at(-1)?.total ?? 0);

  readonly #shown: Signal<ContentBrowserList | undefined> = computed(() => {
    this.#changed();

    return this.#list.data() === undefined || this.registry.data() === undefined
      ? undefined
      : {
          rows: this.#entries().map((entry) => this.#rowOf(entry)),
          total: this.#total(),
          searching: this.#words() !== undefined,
          hasMore: this.#list.hasNextPage(),
          loadingMore: this.#list.isFetchingNextPage(),
        };
  });

  /** The list failed to load its first page; a failed next page leaves the rows and only the load-more control fails. */
  readonly #listFailed = computed(() => this.#list.isError() && !this.#list.isFetchNextPageError());

  /** The list once the server has listed it and the bundles that enrich its rows have loaded. */
  protected readonly browse: AsyncQuery<ContentBrowserList> = {
    data: computed(() => this.#shown()),
    error: computed(() => (this.#listFailed() ? this.#list.error() : this.registry.error())),
    isPending: () => this.#list.isPending() || this.registry.isPending(),
    isError: () => this.#listFailed() || this.registry.isError(),
  };

  /** What the filter bar offers: a field per facet of the list, with the values the server counted. */
  protected readonly fields = computed(() => {
    this.#changed();
    const counted = this.#counted.data() ?? new Map<string, CountedValues>();
    const paged = [...this.#asks()].flatMap(([id, ask]) => (ask.pages > 1 ? [id] : []));

    return filterFields(this.#facets(), {
      counted,
      conditions: this.#current().filters,
      loading: new Set(this.#counted.isFetching() ? paged : []),
      labels: {
        facet: (key) => this.#i18n.translate(key),
        value: (facet, value) => {
          const key = [...(facet.values ?? [])].find(([known]) => known === value)?.[1];

          return key === undefined ? value : this.#i18n.translate(key);
        },
      },
    });
  });

  readonly #index = computed(() => {
    const registry = this.registry.data();

    return registry === undefined ? undefined : entryIndex(registry);
  });
  /** A reference in a description is named and linked from the entries loaded. */
  public readonly links: RichTextLinks = entryLinks(() => this.#index());
  /** What a name in the table previews on hover and focus: the entries the list was built from. */
  public readonly previews: EntryPreviews = entryPreviews(() => this.#index());

  /** The entry the state picks, or `undefined` once the registry is loaded without it. */
  readonly #picked: Signal<ContentEntry | undefined> = computed(() => {
    const { selected } = this.#current();
    const registry = this.registry.data();

    return selected === undefined || registry === undefined
      ? undefined
      : findEntry(registry, selected.kind, selected.name);
  });
  readonly #description = injectEntryDescription(() => this.#picked());
  readonly #stores = computed(() => storeLinksOf(this.#picked()));
  readonly #card: Signal<EntryPreview | undefined> = computed(() => {
    const entry = this.#picked();

    return entry === undefined ? undefined : entryCard(entry, this.#description.data()?.text);
  });
  protected readonly entry: AsyncQuery<ContentBrowserEntry> = {
    data: computed(() =>
      this.registry.data() === undefined
        ? undefined
        : { card: this.#card(), stores: this.#stores(), untranslated: this.#description.data()?.untranslated === true },
    ),
    error: this.registry.error,
    isPending: () => this.registry.isPending(),
    isError: () => this.registry.isError(),
  };

  /** Any change to the state starts the list over at its first page and drops filters its kinds no longer have. */
  protected write(next: ContentBrowserState): void {
    // Each field keeps the words typed into it; its values start over at the first page.
    this.#asks.update((asks) => new Map([...asks].map(([id, ask]) => [id, { ...ask, pages: 1 }])));
    const written = withKnownFilters(next);
    this.#written.set(written);
    this.stateChange.emit(written);
  }

  /** A person searched the values of a field: its counts are asked again for those, from the first page. */
  protected searched({ field, query }: FilterSearch): void {
    this.#asks.update((asks) => new Map(asks).set(field, { search: query, pages: 1 }));
  }

  /** A field was scrolled near its end of values: the next page of them. */
  protected moreValues(field: string): void {
    this.#asks.update((asks) => {
      const ask = asks.get(field) ?? { search: '', pages: 1 };

      return new Map(asks).set(field, { ...ask, pages: ask.pages + 1 });
    });
  }

  protected async more(): Promise<void> {
    if (this.#list.hasNextPage() && !this.#list.isFetchingNextPage()) {
      await this.#list.fetchNextPage();
    }
  }

  #rowOf(entry: ContentEntry): BrowseRow {
    const tone = RARITY_TONES[entry.rarity];
    const names = this.#traitNames();

    const traits = entry.traits.map((trait): Chip => ({
      label: traitLabel(names, trait),
      trait,
      tone,
    }));

    return {
      id: entry.id,
      entry: entry.id,
      name: entry.name,
      to: entryTarget(entry),
      ref: refOf(entry),
      kind: isBrowseKind(entry.kind) ? this.#i18n.translate(KIND_MESSAGES[entry.kind]) : '',
      level: this.#levelText(entry),
      levelValue: 'level' in entry && entry.level !== undefined ? entry.level : undefined,
      creature: entry.kind === ContentKind.Creature ? this.#creatureOf(entry.data) : undefined,
      feat: browseFeat(entry, traits, (id) => this.#index()?.get(id)?.name),
      item: browseItem(entry, traits),
      traits,
      sources: browseSources(entry, this.#licenses()),
      legacy: isLegacyEntry(entry, this.#licenses()),
      replacedBy: replacedBy(entry, this.#replacements()),
    };
  }

  /** The creature's role and size in the UI language, and its Hit Points and Armor Class. */
  #creatureOf({ role, size, hitPoints, armorClass }: CreatureData): BrowseCreature {
    return {
      role: this.#i18n.translate(ROLE_MESSAGES[role]),
      size: this.#i18n.translate(SIZE_MESSAGES[size]),
      sizeOrder: SIZE_ORDER.indexOf(size),
      hitPoints,
      armorClass,
    };
  }

  /** A kit has no level, so it is read where an entry has one. */
  #levelText(entry: ContentEntry): string {
    return 'level' in entry && entry.level !== undefined ? this.#format.number(entry.level) : '';
  }
}
