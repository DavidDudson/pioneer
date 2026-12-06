// oxlint-disable import/max-dependencies -- the one panel of column toggles, order, density and presets, each a frontier part
import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  model,
  output,
  signal,
} from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import type { RowData } from '@tanstack/angular-table';
import { ArrowDown, ArrowUp, X } from 'lucide';

import { Button, ButtonVariant } from '../../actions/button/button.component';
import { SearchInput } from '../../controls/search-input/search-input.component';
import { TextInput } from '../../controls/text-input/text-input.component';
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
import { canSaveName, DEFAULT_MAX_NAME_LENGTH, DEFAULT_MAX_SAVED } from '../table-view/saved-names';
import type { ViewPreset } from '../table-view/table-view-state';
import { TableDensity } from '../table-view/table-view-store';
import { TableDensityControl } from '../table/table-density/table-density.component';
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
  Density: 'frontier.viewOptions.density',
  Presets: 'frontier.viewOptions.presets',
  PresetName: 'frontier.viewOptions.presetName',
  SavePreset: 'frontier.viewOptions.savePreset',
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
 *
 * `showDensity` adds a *Density* switch bound to `[(density)]`. `presets` lists saved column sets, each applied in
 * one press; `presetsEditable` adds a name box to save the current columns (`(presetSaved)`) and a remove button on
 * each (`(presetRemoved)`). Keep both with `injectTableView`: neither is part of a link.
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
    TableDensityControl,
    TextInput,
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
  /** Shows the *Density* switch. */
  public readonly showDensity = input(false, { transform: booleanAttribute });
  public readonly density = model<TableDensity>(TableDensity.Comfortable);
  /** The saved column sets, each with the ids of its columns. */
  public readonly presets = input<ReadonlyArray<ViewPreset>>([]);
  /** Lets the user save the current columns under a name and remove a preset. */
  /** The names of everything saved for the table, presets and views, which share the limit and replace each other. Without it, the presets. */
  public readonly savedNames = input<ReadonlyArray<string> | undefined>(undefined);
  /** The most saved things the account keeps; saving a new name is off once the list is this long. */
  public readonly maxPresets = input(DEFAULT_MAX_SAVED);
  /** The longest preset name the account keeps. */
  public readonly maxPresetNameLength = input(DEFAULT_MAX_NAME_LENGTH);
  public readonly presetsEditable = input(false, { transform: booleanAttribute });
  public readonly presetSaved = output<ViewPreset>();
  public readonly presetRemoved = output<string>();

  protected readonly Message = ViewOptionsMessage;
  protected readonly ButtonVariant = ButtonVariant;
  protected readonly HeadingLevel = HeadingLevel;
  protected readonly drawerParam = DRAWER_PARAM;
  protected readonly removeIcon = X;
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

  protected readonly presetName = signal('');
  protected readonly presetRows = computed(() =>
    this.presets().map((preset) => {
      const available = preset.columns.length > 0;
      const columns = available ? resolveVisible(this.#known(), preset.columns) : [];

      return { name: preset.name, columns, available, active: available && sameIds(columns, this.#shown()) };
    }),
  );
  protected readonly showPresets = computed(() => this.presetRows().length > 0 || this.presetsEditable());
  protected readonly canSavePreset = computed(() =>
    canSaveName(this.presetName(), this.savedNames() ?? this.presets().map((preset) => preset.name), {
      maxSaved: this.maxPresets(),
      maxNameLength: this.maxPresetNameLength(),
    }),
  );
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

  protected applyPreset(columns: ReadonlyArray<string>): void {
    this.visible.set(columns);
  }

  protected savePreset(): void {
    const name = this.presetName().trim();

    if (this.canSavePreset()) {
      this.presetSaved.emit({ name, columns: this.#shown() });
      this.presetName.set('');
    }
  }

  protected reset(): void {
    this.visible.set(undefined);
  }
}
