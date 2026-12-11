import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { SheetMode } from '@pioneer/character/domain';
import { Section, SectionBody, Stack } from '@pioneer/frontier';
import { ActionMode } from '@pioneer/rules/sdk';

import { SheetActions } from '../sheet-actions/sheet-actions.component';
import { SheetCrafting } from '../sheet-crafting/sheet-crafting.component';
import { SheetEarnIncome } from '../sheet-earn-income/sheet-earn-income.component';
import { SheetFormulaBook } from '../sheet-formula-book/sheet-formula-book.component';
import { SheetRest } from '../sheet-rest/sheet-rest.component';
import { SheetRetraining } from '../sheet-retraining/sheet-retraining.component';
import { SheetSectionTabs } from '../sheet-section-tabs/sheet-section-tabs.component';
import { SHEET_SECTIONS, SHEET_TAB_SECTIONS, shownSection } from '../sheet-sections';
import { rememberTab } from '../sheet-tab';
import { Shop } from '../shop/shop.component';

/**
 * The Downtime tab: what the character does between adventures. Rest and the other restoring actions, Earn Income and
 * retraining, the formula book, crafting and the shop.
 */
@Component({
  selector: 'pio-sheet-downtime-tab',
  imports: [
    SheetSectionTabs,
    SheetActions,
    Section,
    SectionBody,
    SheetCrafting,
    SheetEarnIncome,
    SheetFormulaBook,
    SheetRest,
    SheetRetraining,
    Shop,
    Stack,
    TranslocoPipe,
  ],
  templateUrl: './sheet-downtime-tab.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetDowntimeTab {
  protected readonly sections = SHEET_SECTIONS;
  protected readonly Mode = ActionMode.Downtime;
  /** The section the route names, bound from the route's `:section` parameter. */
  public readonly section = input<string>();
  protected readonly sectionOrder = SHEET_TAB_SECTIONS[SheetMode.Downtime];
  protected readonly shown = shownSection(this.sectionOrder, this.section);

  public constructor() {
    rememberTab(SheetMode.Downtime);
  }
}
