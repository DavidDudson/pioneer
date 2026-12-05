import { inject } from '@angular/core';
import { injectPropertyContext, PROPERTY_KINDS, tableFromProperties } from '@pioneer/frontier/data';
import type { PropertyDescriptor, RowData, TableColumn, TableFromPropertiesOptions } from '@pioneer/frontier/data';

/**
 * What `tableFromProperties` and `propertyOrder` read: the registered kinds and the viewer's locale. Call in an
 * injection context, in a component that provides `provideRulesPropertyKinds()` when its properties use a rules kind.
 */
export function injectTableOptions(): TableFromPropertiesOptions {
  return { kinds: inject(PROPERTY_KINDS), context: injectPropertyContext() };
}

/** The columns of every property in the list, in order: a picker's table shows all it has. */
export function propertyColumns<TRow extends RowData>(
  properties: ReadonlyArray<PropertyDescriptor<TRow>>,
  options: TableFromPropertiesOptions,
): ReadonlyArray<TableColumn<TRow>> {
  return tableFromProperties(
    properties,
    properties.map(({ id }) => id),
    options,
  ).build();
}
