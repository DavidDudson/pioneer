import { PropertyKindId } from '@pioneer/frontier/data';
import type { PropertyDescriptor, TableColumn, TableFromPropertiesOptions } from '@pioneer/frontier/data';
import { DAMAGE_GROUP_TYPES, DamageGroup } from '@pioneer/rules/sdk';
import type { DamageAdjustmentTarget, DamageType } from '@pioneer/rules/sdk';
import { propertyColumns, propertyOrder, RulesPropertyKindId, words } from '@pioneer/rules/ui';
import type { Chip, OrderedLines, RowOrder } from '@pioneer/rules/ui';

/**
 * What a damage target's category column says: a group is a group, an area or splash source is a source; a type is
 * physical, energy or neither.
 */
export const TargetCategory = {
  Group: 'group',
  Source: 'source',
  Physical: 'physical',
  Energy: 'energy',
  Other: 'other',
} as const;

export type TargetCategory = (typeof TargetCategory)[keyof typeof TargetCategory];

/** One damage type or group to pick, named, with the types a group covers. */
export interface DamageTargetRow {
  readonly value: DamageAdjustmentTarget;
  readonly label: string;
  readonly category: TargetCategory;
  /** The category's name, already translated. */
  readonly categoryLabel: string;
  /** The names of the types a group covers; empty for a type. */
  readonly includes: ReadonlyArray<string>;
}

const GROUP_CATEGORY: Readonly<Record<DamageGroup, TargetCategory>> = {
  [DamageGroup.All]: TargetCategory.Group,
  [DamageGroup.Physical]: TargetCategory.Group,
  [DamageGroup.Energy]: TargetCategory.Group,
};

/** The category a damage type falls in, by the group that lists it. */
export function categoryOf(type: DamageType): TargetCategory {
  if (DAMAGE_GROUP_TYPES[DamageGroup.Physical].includes(type)) {
    return TargetCategory.Physical;
  }

  return DAMAGE_GROUP_TYPES[DamageGroup.Energy].includes(type) ? TargetCategory.Energy : TargetCategory.Other;
}

/** The category of a group. */
export const categoryOfGroup = (group: DamageGroup): TargetCategory => GROUP_CATEGORY[group];

/** The types a group covers; `all` covers every type, which the row says by listing none. */
export function typesOf(group: DamageGroup): ReadonlyArray<DamageType> {
  return group === DamageGroup.All ? [] : DAMAGE_GROUP_TYPES[group];
}

export const targetValue = (row: DamageTargetRow): DamageAdjustmentTarget => row.value;
export const targetLabel = (row: DamageTargetRow): string => row.label;

const chips = (labels: ReadonlyArray<string>): ReadonlyArray<Chip> => labels.map((label): Chip => ({ label }));

/** The properties of a damage target: the name, its category, and for a group the types it covers. */
const DAMAGE_TARGET_PROPERTIES: ReadonlyArray<PropertyDescriptor<DamageTargetRow>> = [
  {
    id: 'name',
    label: 'play.dice.targetColumns.name',
    kind: PropertyKindId.Text,
    value: (row) => row.label,
    width: 'md',
  },
  {
    id: 'category',
    label: 'play.dice.targetColumns.category',
    kind: RulesPropertyKindId.Chips,
    value: (row) => chips([row.categoryLabel]),
    width: 'sm',
  },
  {
    id: 'includes',
    label: 'play.dice.targetColumns.includes',
    kind: RulesPropertyKindId.OrderedLines,
    value: (row): OrderedLines => ({ order: row.includes.length, lines: row.includes.map((name) => words(name)) }),
    width: 'lg',
  },
];

/** How the targets are searched and sorted; the list is short, so the caller holds all of it. */
export function damageTargetOrder(options: TableFromPropertiesOptions): RowOrder<DamageTargetRow> {
  return propertyOrder(DAMAGE_TARGET_PROPERTIES, targetLabel, options);
}

/** The columns of a damage target picker. */
export function damageTargetColumns(options: TableFromPropertiesOptions): ReadonlyArray<TableColumn<DamageTargetRow>> {
  return propertyColumns(DAMAGE_TARGET_PROPERTIES, options);
}
