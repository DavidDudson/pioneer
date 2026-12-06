import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Section, SectionBody } from '@pioneer/frontier';

import { SheetCompanionSection } from '../sheet-companion-section/sheet-companion-section.component';
import { SheetFamiliarSection } from '../sheet-familiar-section/sheet-familiar-section.component';
import { SHEET_SECTIONS } from '../sheet-sections';
import type { SheetSection } from '../sheet-sections';

/**
 * The Familiar and Companion sections of the Encounter tab, side by side: a character with both reads them in that
 * order (animal-companions.md, "The animal companion on the player sheet").
 */
@Component({
  selector: 'pio-sheet-companion-sections',
  imports: [Section, SectionBody, SheetCompanionSection, SheetFamiliarSection, TranslocoPipe],
  templateUrl: './sheet-companion-sections.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetCompanionSections {
  /** The section the route names, if any: the others are concealed. */
  public readonly shown = input<SheetSection | undefined>();

  protected readonly sections = SHEET_SECTIONS;
}
