import { NgTemplateOutlet } from '@angular/common';
import {
  afterEveryRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { FlexRender } from '@tanstack/angular-table';
import type { RowData } from '@tanstack/angular-table';
import { cva } from 'class-variance-authority';
import { ChevronDown, ChevronUp } from 'lucide';

import { Button } from '../../../actions/button/button.component';
import { Icon } from '../../../icon/icon.component';
import { injectTranslate } from '../../../locale/inject-translate';
import { headerMenuEntries } from '../header-menu/header-menu-entries';
import { HeaderMenuAction, TableHeaderMenu } from '../header-menu/header-menu.component';
import type { HeaderMenuEntry } from '../header-menu/header-menu.component';
import { HEADER_KEY } from '../table-features';
import type { TableHeader } from '../table-features';
import { ariaSort } from '../table-sort';

const rankClasses = cva('text-caption text-fg-muted')();
const hiddenClasses = cva('sr-only')();

const SORT_ICON = { asc: ChevronUp, desc: ChevronDown } as const;

/**
 * One column header: the `columnheader` cell, which owns `aria-sort`. With `showMenu` its buttons stay off the Tab
 * order, since the table's roving focus makes the cell the one stop: Enter or Space on the focused cell sorts,
 * and Alt+Down opens the menu.
 */
@Component({
  selector: '[fr-table-header-cell]',
  imports: [Button, FlexRender, Icon, NgTemplateOutlet, TableHeaderMenu],
  templateUrl: './header-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'columnheader',
    '[attr.aria-sort]': 'sortName()',
    '[attr.aria-keyshortcuts]': 'shortcuts()',
    '[class]': 'classes()',
    '(keydown)': 'keydown($event)',
  },
})
export class TableHeaderCell<TData extends RowData> {
  public readonly header = input.required<TableHeader<TData>>();
  /** How many columns the table sorts by. */
  public readonly sortCount = input(0);
  /** Shows the column menu: a table's header has one, a picker's has none. */
  public readonly showMenu = input(false, { transform: booleanAttribute });
  public readonly classes = input('');
  /** The column can be hidden from its menu: it is `hideable` and not the last one shown. */
  public readonly canHide = input(false, { transform: booleanAttribute });
  public readonly hideRequested = output();
  public readonly filterRequested = output();

  protected readonly headerMenu = viewChild(TableHeaderMenu);

  readonly #translate = injectTranslate();
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  public constructor() {
    /*
     * Every render: the menu trigger writes its own tabindex when it opens and closes, and the cell must stay the
     * only Tab stop of the header.
     */
    afterEveryRender({
      write: () => {
        if (!this.showMenu()) {
          return;
        }

        for (const button of this.#host.querySelectorAll('button')) {
          if (button.getAttribute('tabindex') !== '-1') {
            button.setAttribute('tabindex', '-1');
          }
        }
      },
    });
  }

  /** A string header is a message key, translated so a language switch re-renders it. */
  protected readonly label = computed(() => {
    const { header } = this.header().column.columnDef;

    const parsed = HEADER_KEY.safeParse(header);

    return parsed.success ? this.#translate()(parsed.data) : undefined;
  });

  protected readonly sortName = computed(() => ariaSort(this.header()));
  /** Alt+Down opens the menu from the cell. */
  protected readonly shortcuts = computed(() => (this.entries().length > 0 ? 'Alt+ArrowDown' : undefined));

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
    const name = this.label();

    return name === undefined
      ? this.#translate()('frontier.table.menu.labelGeneric')
      : this.#translate()('frontier.table.menu.label', { column: name });
  });

  /** What the menu offers: only what applies to this column, so a column with nothing to do has no menu. */
  protected readonly entries = computed<ReadonlyArray<HeaderMenuEntry>>(() =>
    this.showMenu()
      ? headerMenuEntries(this.header().column, { canHide: this.canHide(), translate: this.#translate() })
      : [],
  );

  protected choose(action: HeaderMenuAction): void {
    const { column } = this.header();

    switch (action) {
      case HeaderMenuAction.SortAscending: {
        this.sortAlone(false);
        break;
      }

      case HeaderMenuAction.SortDescending: {
        this.sortAlone(true);
        break;
      }

      case HeaderMenuAction.ClearSort: {
        column.clearSorting();
        break;
      }

      case HeaderMenuAction.Hide: {
        this.hide();
        break;
      }

      case HeaderMenuAction.AddFilter: {
        this.filterRequested.emit();
        break;
      }
    }
  }

  /** The menu gave focus back to its trigger, which is off the Tab order: the cell is the stop, so take it back. */
  protected refocus(): void {
    queueMicrotask(() => {
      const active = document.activeElement;

      if (active === document.body || (active !== this.#host && this.#host.contains(active))) {
        this.#host.focus();
      }
    });
  }

  /** The cell is about to go: leave focus on a header that stays, not on the page. */
  private hide(): void {
    const next = this.#host.nextElementSibling ?? this.#host.previousElementSibling;

    if (next instanceof HTMLElement) {
      next.focus();
    }

    this.hideRequested.emit();
  }

  /** The menu's sort replaces any other sorted column, unlike Shift on the button. */
  private sortAlone(descending: boolean): void {
    const { column } = this.header();

    this.header()
      .getContext()
      .table.setSorting([{ id: column.id, desc: descending }]);
  }

  protected keydown(event: KeyboardEvent): void {
    if (!this.showMenu() || event.target !== this.#host) {
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();

      if (this.header().column.getCanSort()) {
        this.header().column.toggleSorting(undefined, event.shiftKey);
      }
    } else if (event.altKey && event.key === 'ArrowDown') {
      event.preventDefault();
      this.headerMenu()?.open();
    }
  }

  /** Shift adds the column to the sort; a plain press sorts by it alone. */
  protected sort(press: MouseEvent): void {
    this.header().column.toggleSorting(undefined, press.shiftKey);
  }
}
