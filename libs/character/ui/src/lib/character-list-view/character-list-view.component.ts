import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import type { Character } from '@pioneer/character/domain';
import {
  AsyncData,
  AsyncPending,
  AsyncRegion,
  Button,
  EmptyState,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateTitle,
  SearchInput,
  Stack,
  TableToolbar,
  Text,
  ToolbarFilters,
} from '@pioneer/frontier';
import type { AsyncQuery, FilterCondition, FilterField, FilterSearch, LoadMoreQuery } from '@pioneer/frontier';
import { FilterBar, Table, ViewOptions, ViewTabs } from '@pioneer/frontier/data';
import type { TableColumn, TableDensity, TableViewSort, ViewPreset, ViewTab } from '@pioneer/frontier/data';
import { Users } from 'lucide';

import type { CharacterListShown } from '../character-list';

/** A character's row id. */
function characterKey(character: Character): string {
  return character.id;
}

const ListMessage = {
  Label: 'characterList.label',
  Search: 'characterList.search',
  Count: 'characterList.count',
  Caption: 'characterList.caption',
  LoadError: 'characterList.loadError',
  Empty: 'characterList.empty',
  EmptyHint: 'characterList.emptyHint',
  NoMatches: 'characterList.noMatches',
  NoMatchesHint: 'characterList.noMatchesHint',
  Clear: 'characterList.clear',
} as const;

/**
 * The characters list: a name search and the filter bar over a table of the player's characters, which load a page at a time.
 * It only draws what it is given and reports every change; the page keeps the filters in the address and asks the
 * server (ADR-0028). The bar's fields come with the values the server counted, and the bar asks for more of them, or
 * for those matching what was typed, through `fieldSearched` and `fieldMoreRequested`.
 */
@Component({
  selector: 'pio-character-list-view',
  imports: [
    AsyncData,
    AsyncPending,
    AsyncRegion,
    Button,
    EmptyState,
    EmptyStateDescription,
    EmptyStateHeader,
    EmptyStateMedia,
    EmptyStateTitle,
    FilterBar,
    SearchInput,
    Stack,
    Table,
    TableToolbar,
    Text,
    ToolbarFilters,
    TranslocoPipe,
    ViewOptions,
    ViewTabs,
  ],
  templateUrl: './character-list-view.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterListView {
  /** What the filter bar offers: a field per property, with the values counted so far. */
  public readonly fields = input.required<ReadonlyArray<FilterField>>();
  /** The bar's chips. */
  public readonly filters = input.required<ReadonlyArray<FilterCondition>>();
  /** The words in the name search. */
  public readonly search = input.required<string>();
  /** The list once the server has answered the first page. */
  public readonly list = input.required<AsyncQuery<CharacterListShown>>();
  /** The table's columns, from the character properties. */
  public readonly columns = input.required<ReadonlyArray<TableColumn<Character>>>();
  /** The sorted columns; the server orders the rows. */
  public readonly sorting = input.required<ReadonlyArray<TableViewSort>>();
  /** The ids of the shown columns; none is the default set. */
  public readonly visible = input.required<ReadonlyArray<string> | undefined>();
  public readonly density = input.required<TableDensity>();
  /** The column sets the user saved. */
  public readonly presets = input.required<ReadonlyArray<ViewPreset>>();
  /** The views the user saved, as tabs. */
  public readonly views = input.required<ReadonlyArray<ViewTab>>();
  /** The name of the saved view the address shows. */
  public readonly currentView = input.required<string | undefined>();
  /** The names of everything saved for the list, which share one limit. */
  public readonly savedNames = input.required<ReadonlyArray<string>>();
  /** The next pages of the list: the infinite query behind it. */
  public readonly pages = input.required<LoadMoreQuery>();

  public readonly filtersChange = output<ReadonlyArray<FilterCondition>>();
  public readonly searched = output<string>();
  /** A person typed in the option search of a long field. */
  public readonly fieldSearched = output<FilterSearch>();
  /** A long field was scrolled near its end: the id of the field. */
  public readonly fieldMoreRequested = output<string>();
  public readonly sortingChange = output<ReadonlyArray<TableViewSort>>();
  public readonly visibleChange = output<ReadonlyArray<string> | undefined>();
  public readonly densityChange = output<TableDensity>();
  public readonly presetSaved = output<ViewPreset>();
  public readonly presetRemoved = output<string>();
  /** A saved view's tab was pressed: its name. */
  public readonly viewUsed = output<string>();
  /** The user saved what the list shows under this name. */
  public readonly viewSaved = output<string>();
  /** The user removed the saved view of this name. */
  public readonly viewRemoved = output<string>();
  /** Every chip and the words were cleared. */
  public readonly cleared = output();

  protected readonly Message = ListMessage;
  protected readonly characterKey = characterKey;
  protected readonly emptyIcon = Users;
}
