import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, model, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import type { RowData } from '@tanstack/angular-table';
import { ArrowDown, ArrowUp } from 'lucide';

import { Button, ButtonVariant } from '../../actions/button/button.component';
import { SearchInput } from '../../controls/search-input/search-input.component';
import { ToggleButton } from '../../controls/toggle-button/toggle-button.component';
import { Icon } from '../../icon/icon.component';
import { Box } from '../../layout/box/box.component';
import { Drawer } from '../../layout/drawer/drawer.component';
import { Dropdown } from '../../layout/dropdown/dropdown.component';
import { Stack } from '../../layout/stack/stack.component';
import { ListItem } from '../../list/list-item/list-item.component';
import { List } from '../../list/list/list.component';
import { injectTranslate } from '../../locale/inject-translate';
import { Heading, HeadingLevel } from '../../text/heading/heading.component';
import type { TableColumn } from '../table/table-features';
import { defaultVisible, describeColumn, resolveVisible, sameIds } from '../table/table-parts';
import type { KnownColumn } from '../table/table-parts';
import { allShown, moved, positions, SEARCH_THRESHOLD, toggled, toggleGroups } from './view-options-model';

const ViewOptionsMessage = {
  Trigger: 'frontier.viewOptions.trigger',
  Title: 'frontier.viewOptions.title',
  Order: 'frontier.viewOptions.order',
  Search: 'frontier.viewOptions.search',
  ShowAll: 'frontier.viewOptions.showAll',
  Reset: 'frontier.viewOptions.reset',
  DefaultGroup: 'frontier.viewOptions.defaultGroup',
} as const;

/** The drawer's query parameter, apart from the `drawer` a page's detail panel uses. */
const DRAWER_PARAM = 'view';

/** A column's label in the active language: its header when that is a message key, else as it is. */
function columnLabel(column: KnownColumn, translate: (key: string) => string): string {
  return column.translated ? translate(column.label) : column.label;
}

/**
 * Show, hide and reorder a table's columns, from the toolbar (`frToolbarView`). Give it the same `columns` as the
 * `fr-table` and bind `[(visible)]` to its `[(visibleColumns)]`, or to `injectTableView`'s `visible`. `visible` is the ids of
 * the shown columns in order; `undefined` is the table's default.
 *
 * Every column is listed, grouped by the group its definition names, with a search above ten. A column that is not
 * `hideable`, and the last one shown, are locked on. The shown columns are listed again in order, each with
 * *Move up* and *Move down*. *Show all* and *Reset* sit at the foot. The panel is a dropdown from `lg` up and a
 * `fr-drawer` below it.
 */
@Component({
  selector: 'fr-view-options',
  imports: [
    Box,
    Button,
    Drawer,
    Dropdown,
    Heading,
    Icon,
    List,
    ListItem,
    NgTemplateOutlet,
    SearchInput,
    Stack,
    ToggleButton,
    TranslocoPipe,
  ],
  templateUrl: './view-options.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class ViewOptions<TData extends RowData> {
  public readonly columns = input.required<ReadonlyArray<TableColumn<TData>>>();
  /** The ids of the shown columns, in order; `undefined` is the table's default. */
  public readonly visible = model<ReadonlyArray<string> | undefined>(undefined);

  protected readonly Message = ViewOptionsMessage;
  protected readonly ButtonVariant = ButtonVariant;
  protected readonly HeadingLevel = HeadingLevel;
  protected readonly drawerParam = DRAWER_PARAM;
  protected readonly upIcon = ArrowUp;
  protected readonly downIcon = ArrowDown;
  protected readonly dropdownOpen = signal(false);
  protected readonly drawerOpen = signal(false);
  protected readonly query = linkedSignal({
    source: () => this.dropdownOpen() || this.drawerOpen(),
    computation: () => '',
  });

  readonly #translate = injectTranslate();
  readonly #known = computed(() => this.columns().flatMap((column) => describeColumn(column)));
  readonly #shown = computed(() => resolveVisible(this.#known(), this.visible()));

  protected readonly searchable = computed(() => this.#known().length > SEARCH_THRESHOLD);
  protected readonly groups = computed(() => {
    const translate = this.#translate();

    return toggleGroups(this.#known(), this.#shown(), {
      label: (column) => columnLabel(column, translate),
      heading: translate,
      fallback: translate(ViewOptionsMessage.DefaultGroup),
      query: this.searchable() ? this.query() : '',
    });
  });
  protected readonly order = computed(() => {
    const translate = this.#translate();

    return positions(this.#known(), this.#shown(), (column) => columnLabel(column, translate));
  });
  protected readonly allShown = computed(() => this.#shown().length === this.#known().length);
  protected readonly atDefault = computed(() => sameIds(this.#shown(), defaultVisible(this.#known())));

  protected show(id: string, shown: boolean): void {
    this.visible.set(toggled(this.#known(), this.#shown(), { id, shown }));
  }

  protected move(id: string, step: -1 | 1): void {
    this.visible.set(moved(this.#shown(), id, step));
  }

  protected showAll(): void {
    this.visible.set(allShown(this.#known(), this.#shown()));
  }

  protected reset(): void {
    this.visible.set(undefined);
  }
}
