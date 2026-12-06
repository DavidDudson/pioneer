import { PropertyKindId } from '@pioneer/frontier/data';
import type { PropertyDescriptor, TableColumn, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import type { ContentId } from '@pioneer/rules/sdk';
import { propertyColumns, propertyOrder } from '@pioneer/rules/ui';
import type { RowOrder } from '@pioneer/rules/ui';

/** One weapon an item can take the shape of. */
export interface WeaponRow {
  readonly value: ContentId;
  readonly label: string;
}

/** The shape picker's one property: the weapon's name. */
const WEAPON_PROPERTIES: ReadonlyArray<PropertyDescriptor<WeaponRow>> = [
  {
    id: 'name',
    label: 'character.sheet.shape.columnName',
    kind: PropertyKindId.Text,
    value: (row) => row.label,
    width: 'md',
  },
];

/** How the shape rows are searched and sorted. */
export function weaponOrder(options: TableFromPropertiesOptions): RowOrder<WeaponRow> {
  return propertyOrder(WEAPON_PROPERTIES, (row) => row.label, options);
}

/** The column of the shape picker: the weapon's name. */
export function weaponColumns(options: TableFromPropertiesOptions): ReadonlyArray<TableColumn<WeaponRow>> {
  return propertyColumns(WEAPON_PROPERTIES, options);
}

export const weaponValue = (row: WeaponRow): string => row.value;
export const weaponLabel = (row: WeaponRow): string => row.label;
