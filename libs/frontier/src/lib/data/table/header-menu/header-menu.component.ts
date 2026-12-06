import { Menu, MenuContent, MenuItem, MenuTrigger } from '@angular/aria/menu';
import { OverlayModule } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, computed, effect, input, output, viewChild } from '@angular/core';
import type { ValueOf } from '@pioneer/shared/kernel';
import { cva } from 'class-variance-authority';
import { EllipsisVertical } from 'lucide';

import { Icon } from '../../../icon/icon.component';
import { OverlayAlign, overlayPositions } from '../../../overlay-positions';
import { elevationVariants } from '../../../tokens';

/** What a column header's menu can do to its column. */
export const HeaderMenuAction = {
  SortAscending: 'sortAscending',
  SortDescending: 'sortDescending',
  ClearSort: 'clearSort',
  Hide: 'hide',
  AddFilter: 'addFilter',
} as const;

export type HeaderMenuAction = ValueOf<typeof HeaderMenuAction>;

/** One entry of the menu. */
export interface HeaderMenuEntry {
  readonly action: HeaderMenuAction;
  /** Already translated. */
  readonly label: string;
  readonly disabled: boolean;
}

const POSITIONS = overlayPositions(OverlayAlign.Start);

const triggerClasses = cva(
  'inline-flex h-control-xs w-control-xs shrink-0 cursor-pointer items-center justify-center text-fg-muted hover:bg-surface-sunken',
)();

const panelClasses = cva(`z-overlay min-w-listbox border p-2xs ${elevationVariants.overlay}`)();

const itemClasses = cva(
  'cursor-pointer px-sm py-sm font-ui text-body text-fg-default aria-disabled:cursor-default aria-disabled:opacity-disabled pointer-fine:py-xs highlighted:bg-surface-sunken',
)();

/** The menu in a column header. It opens under its trigger, never as a modal; `chosen` is the entry's action. */
@Component({
  selector: 'fr-table-header-menu',
  imports: [Icon, Menu, MenuContent, MenuItem, MenuTrigger, OverlayModule],
  templateUrl: './header-menu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class TableHeaderMenu {
  public readonly entries = input.required<ReadonlyArray<HeaderMenuEntry>>();
  /** The trigger's accessible name, already translated. */
  public readonly label = input.required<string>();
  public readonly chosen = output<HeaderMenuAction>();
  /** The menu closed, by a choice or by Escape: focus is back on the trigger. */
  public readonly closed = output();

  protected readonly menu = viewChild(Menu);
  protected readonly trigger = viewChild(MenuTrigger);
  protected readonly menuIcon = EllipsisVertical;
  protected readonly positions = POSITIONS;
  protected readonly triggerClasses = triggerClasses;
  protected readonly panelClasses = panelClasses;
  protected readonly itemClasses = itemClasses;
  protected readonly expanded = computed(() => this.trigger()?.expanded() ?? false);

  #wasExpanded = false;

  public constructor() {
    effect(() => {
      const expanded = this.expanded();

      if (this.#wasExpanded && !expanded) {
        this.closed.emit();
      }

      this.#wasExpanded = expanded;
    });
  }

  /** Opens the menu, as its trigger does. */
  public open(): void {
    this.trigger()?.open();
  }

  protected choose(action: HeaderMenuAction | undefined): void {
    if (action !== undefined) {
      this.chosen.emit(action);
    }
  }
}
