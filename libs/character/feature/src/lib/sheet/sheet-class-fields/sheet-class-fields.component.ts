import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Grid, InlineEditor, InlineField } from '@pioneer/frontier';
import type { InlineEdit } from '@pioneer/frontier';
import {
  CLASS_PICKER_COLUMNS,
  CLASS_PROPERTIES,
  KEY_ATTRIBUTE_PICKER_COLUMNS,
  KEY_ATTRIBUTE_PROPERTIES,
  SUBCLASS_PICKER_COLUMNS,
  SUBCLASS_PROPERTIES,
  TablePicker,
} from '@pioneer/rules/ui';

import type { BuildPicks, ClassPicks } from '../sheet-build-picks';
import { injectClassRows } from '../sheet-class-rows';
import { SheetState } from '../sheet-state';

/** The labels of the three pickers, as message keys spelled out in full. */
interface ClassLabels {
  readonly class: string;
  readonly subclass: string;
  readonly keyAttribute: string;
}

const FIRST_LABELS: ClassLabels = {
  class: 'character.sheet.class',
  subclass: 'character.sheet.subclass',
  keyAttribute: 'character.sheet.keyAttribute',
};

const SECOND_LABELS: ClassLabels = {
  class: 'character.sheet.secondClass',
  subclass: 'character.sheet.secondSubclass',
  keyAttribute: 'character.sheet.secondKeyAttribute',
};

/**
 * The class pickers on the sheet: the class, then the subclass and the key attribute when the class asks for them (a
 * fighter has no subclass, a cleric no key attribute to choose). Each is its own inline edit over a table.
 */
@Component({
  selector: 'pio-sheet-class-fields',
  imports: [Grid, InlineEditor, InlineField, TablePicker, TranslocoPipe],
  templateUrl: './sheet-class-fields.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetClassFields {
  public readonly picks = input.required<BuildPicks>();
  public readonly classField = input.required<InlineEdit<string | undefined>>();
  /** Whether these are the second class's pickers (Dual Class), not the first's. */
  public readonly second = input(false);

  protected readonly classProperties = CLASS_PROPERTIES;
  protected readonly classColumns = CLASS_PICKER_COLUMNS;
  protected readonly subclassProperties = SUBCLASS_PROPERTIES;
  protected readonly subclassColumns = SUBCLASS_PICKER_COLUMNS;
  protected readonly keyAttributeProperties = KEY_ATTRIBUTE_PROPERTIES;
  protected readonly keyAttributeColumns = KEY_ATTRIBUTE_PICKER_COLUMNS;
  protected readonly rows = injectClassRows(inject(SheetState), () => this.second());
  protected readonly classPicks = computed((): ClassPicks => (this.second() ? this.picks().second : this.picks()));
  protected readonly labels = computed((): ClassLabels => (this.second() ? SECOND_LABELS : FIRST_LABELS));
  /** What the class calls its subclass ("Druidic Order", "Muse"); undefined until the content loads or when it names none. */
  protected readonly subclassName = computed((): string | undefined => this.classPicks().subclass()?.name);
}
