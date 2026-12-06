import type { SelectOption } from '@pioneer/frontier';
import { PropertyKindId } from '@pioneer/frontier/data';
import type { PropertyDescriptor, TableColumn, TableFromPropertiesOptions } from '@pioneer/frontier/data';

import { propertyColumns } from '../properties/table-options';
import { propertyOrder } from './picker-rows';
import type { RowOrder } from './picker-rows';

export const optionValue = <TValue extends string>(row: SelectOption<TValue>): TValue => row.value;
export const optionLabel = (row: SelectOption<string>): string => row.label;

/** The one property of an option: its label under `header`. */
function optionProperties<TValue extends string>(
  header: string,
): ReadonlyArray<PropertyDescriptor<SelectOption<TValue>>> {
  return [{ id: 'name', label: header, kind: PropertyKindId.Text, value: optionLabel, width: 'md' }];
}

/** How a short list of options is searched and sorted: by label. */
export function optionOrder<TValue extends string>(
  options: TableFromPropertiesOptions,
): RowOrder<SelectOption<TValue>> {
  return propertyOrder(optionProperties<TValue>(''), optionLabel, options);
}

/** The one column of an option picker: the option's label under `header`. */
export function optionColumns<TValue extends string>(
  header: string,
  options: TableFromPropertiesOptions,
): ReadonlyArray<TableColumn<SelectOption<TValue>>> {
  return propertyColumns(optionProperties<TValue>(header), options);
}
