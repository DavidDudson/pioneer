import type { PickerSort } from '@pioneer/frontier/data';

import { shownBy } from '../origin-picker/origin-picker-table';
import type { ShownRows } from '../origin-picker/origin-picker-table';
import { ClassPickerColumn } from './class-picker-row';
import type { ClassPickerRow, KeyAttributePickerRow, SubclassPickerRow } from './class-picker-row';

/** How a class orders by a column: its hit points, then name. */
function classOrder(left: ClassPickerRow, right: ClassPickerRow, sort: PickerSort): number {
  return sort.column === ClassPickerColumn.HitPoints ? left.hitPoints - right.hitPoints : 0;
}

/** How a key attribute orders by a column: the character's modifier, then name. */
function keyAttributeOrder(left: KeyAttributePickerRow, right: KeyAttributePickerRow, sort: PickerSort): number {
  return sort.column === ClassPickerColumn.Modifier ? left.modifier - right.modifier : 0;
}

/** The classes whose name holds `query`, by name or hit points when asked. */
export const shownClassRows: ShownRows<ClassPickerRow> = shownBy(classOrder);

/** The subclasses whose name holds `query`, by name when asked. */
export const shownSubclassRows: ShownRows<SubclassPickerRow> = shownBy(() => 0);

/** The key attributes whose name holds `query`, by name or modifier when asked. */
export const shownKeyAttributeRows: ShownRows<KeyAttributePickerRow> = shownBy(keyAttributeOrder);
