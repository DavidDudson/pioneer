import { AreaValue, TargetValue } from '@pioneer/rules/sdk';

/** Message keys the spell picker renders with, spelled out so the key check sees them. */
export const SpellPickerMessage = {
  Rank: 'rules.spellPicker.column.rank',
  Traditions: 'rules.spellPicker.column.traditions',
  Cast: 'rules.spellPicker.column.cast',
  Range: 'rules.spellPicker.column.range',
  AreaTargets: 'rules.spellPicker.column.areaTargets',
  Duration: 'rules.spellPicker.column.duration',
  Save: 'rules.spellPicker.column.save',
} as const;

export const AREA_MESSAGES: Readonly<Record<AreaValue, string>> = {
  [AreaValue.Burst]: 'rules.facet.area.burst',
  [AreaValue.Cone]: 'rules.facet.area.cone',
  [AreaValue.Cube]: 'rules.facet.area.cube',
  [AreaValue.Cylinder]: 'rules.facet.area.cylinder',
  [AreaValue.Emanation]: 'rules.facet.area.emanation',
  [AreaValue.Line]: 'rules.facet.area.line',
  [AreaValue.Square]: 'rules.facet.area.square',
  [AreaValue.None]: 'rules.facet.area.none',
};

export const TARGET_MESSAGES: Readonly<Record<TargetValue, string>> = {
  [TargetValue.Single]: 'rules.facet.targets.single',
  [TargetValue.Multiple]: 'rules.facet.targets.multiple',
  [TargetValue.Allies]: 'rules.facet.targets.allies',
  [TargetValue.Self]: 'rules.facet.targets.self',
  [TargetValue.None]: 'rules.facet.targets.none',
};
