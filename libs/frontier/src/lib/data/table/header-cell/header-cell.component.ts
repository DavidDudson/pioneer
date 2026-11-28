import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FlexRender } from '@tanstack/angular-table';
import type { RowData } from '@tanstack/angular-table';
import { cva } from 'class-variance-authority';
import { ChevronDown, ChevronUp } from 'lucide';

import { Button } from '../../../actions/button/button.component';
import { Icon } from '../../../icon/icon.component';
import { injectTranslate } from '../../../locale/inject-translate';
import { HeaderMenuAction, TableHeaderMenu } from '../header-menu/header-menu.component';
import type { HeaderMenuEntry } from '../header-menu/header-menu.component';
import { HEADER_KEY } from '../table-features';
import type { TableHeader } from '../table-features';
import { ariaSort } from '../table-sort';

const rankClasses = cva('text-caption text-fg-muted')();
const hiddenClasses = cva('sr-only')();

const SORT_ICON = { asc: ChevronUp, desc: ChevronDown } as const;

/**
 * One column header: the `columnheader` cell, which owns `aria-sort`. It holds the label, a sort toggle when the
 * column sorts, and a menu of what can be done to the column (sort either way, clear the sort, hide it, add a
 * filter on it) when it offers any.
 */
@Component({
  selector: '[fr-table-header-cell]',
  imports: [Button, FlexRender, Icon, NgTemplateOutlet, TableHeaderMenu],
  templateUrl: './header-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'columnheader',
    '[attr.aria-sort]': 'sortName()',
    '[class]': 'classes()',
  },
})
export class TableHeaderCell<TData extends RowData> {
  public readonly header = input.required<TableHeader<TData>>();
  /** How many columns the table sorts by. */
  public readonly sortCount = input(0);
  /** Shows the column menu: a table's header has one, a picker's has none. */
  public readonly menu = input(false, { transform: booleanAttribute });
  /** The cell's classes, which the table sets for density and pinning. */
  public readonly classes = input('');
  /** The column can be hidden from its menu: it is `hideable` and not the last one shown. */
  public readonly canHide = input(false, { transform: booleanAttribute });
  /** *Hide column* was chosen. */
  public readonly hidden = output();
  /** *Add filter* was chosen. */
  public readonly filterRequested = output();

  readonly #translate = injectTranslate();

  /** A string header is a message key, translated so a language switch re-renders it. */
  protected readonly label = computed(() => {
    const { header } = this.header().column.columnDef;

    const parsed = HEADER_KEY.safeParse(header);

    return parsed.success ? this.#translate()(parsed.data) : undefined;
  });

  protected readonly sortName = computed(() => ariaSort(this.header()));

  protected readonly sortIcon = computed(() => {
    const sorted = this.header().column.getIsSorted();

    return sorted === false ? undefined : SORT_ICON[sorted];
  });

  /** This column's place in the sort, from 1, shown only while more than one column sorts. */
  protected readonly rank = computed(() => {
    const { column } = this.header();

    return this.sortCount() > 1 && column.getIsSorted() !== false ? column.getSortIndex() + 1 : undefined;
  });

  protected readonly rankClasses = rankClasses;
  protected readonly hiddenClasses = hiddenClasses;
  /** Says what the rank digit means to a screen reader. */
  protected readonly rankLabel = computed(() => {
    const place = this.rank();

    return place === undefined ? '' : this.#translate()('frontier.table.sortRank', { rank: place });
  });

  protected readonly menuLabel = computed(() => {
    const { column } = this.header();

    return this.#translate()('frontier.table.menu.label', { column: this.label() ?? column.id });
  });

  /** What the menu offers: only what applies to this column, so a column with nothing to do has no menu. */
  protected readonly entries = computed<ReadonlyArray<HeaderMenuEntry>>(() => {
    if (!this.menu()) {
      return [];
    }

    const translate = this.#translate();
    const { column } = this.header();
    const sorted = column.getIsSorted();

    const sorting: ReadonlyArray<HeaderMenuEntry> = column.getCanSort()
      ? [
          {
            action: HeaderMenuAction.SortAscending,
            label: translate('frontier.table.menu.sortAscending'),
            disabled: sorted === 'asc',
          },
          {
            action: HeaderMenuAction.SortDescending,
            label: translate('frontier.table.menu.sortDescending'),
            disabled: sorted === 'desc',
          },
          {
            action: HeaderMenuAction.ClearSort,
            label: translate('frontier.table.menu.clearSort'),
            disabled: sorted === false,
          },
        ]
      : [];

    const hiding: ReadonlyArray<HeaderMenuEntry> = this.canHide()
      ? [{ action: HeaderMenuAction.Hide, label: translate('frontier.table.menu.hide'), disabled: false }]
      : [];

    const filtering: ReadonlyArray<HeaderMenuEntry> =
      column.columnDef.meta?.filterable === true
        ? [{ action: HeaderMenuAction.AddFilter, label: translate('frontier.table.menu.addFilter'), disabled: false }]
        : [];

    return [...sorting, ...hiding, ...filtering];
  });

  protected choose(action: HeaderMenuAction): void {
    const { column } = this.header();

    switch (action) {
      case HeaderMenuAction.SortAscending: {
        column.toggleSorting(false);
        break;
      }

      case HeaderMenuAction.SortDescending: {
        column.toggleSorting(true);
        break;
      }

      case HeaderMenuAction.ClearSort: {
        column.clearSorting();
        break;
      }

      case HeaderMenuAction.Hide: {
        this.hidden.emit();
        break;
      }

      case HeaderMenuAction.AddFilter: {
        this.filterRequested.emit();
        break;
      }
    }
  }

  /** Shift adds the column to the sort; a plain press sorts by it alone. */
  protected sort(press: MouseEvent): void {
    this.header().column.toggleSorting(undefined, press.shiftKey);
  }
}
