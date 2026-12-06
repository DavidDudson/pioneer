import { PropertyKindId } from '@pioneer/frontier/data';
import type { PropertyDescriptor } from '@pioneer/frontier/data';
import {
  AreaValue,
  CastActions,
  DEFENSE_FACET,
  DefenseValue,
  DURATION_FACET,
  RANGE_FACET,
  TargetValue,
  TRADITION_FACET,
} from '@pioneer/rules/sdk';
import type { ValueOf } from '@pioneer/shared/kernel';

import { ActionKind } from '../picker-cells/picker-cell-messages';
import { AREA_MESSAGES, SpellPickerMessage, TARGET_MESSAGES } from '../spell-picker/spell-picker-messages';
import { RarityTraitsCell } from './cells/rarity-traits-cell.component';
import { SpellRankCell } from './cells/spell-rank-cell.component';
import { NAME_PROPERTY, SOURCE_PROPERTY, TRAITS_PROPERTY } from './common-properties';
import { fromFacet } from './from-facet';
import { RulesPropertyKindId } from './rules-property-kinds';
import type { SpellFacts } from './spell-facts';

/** The ids of a spell's properties, which a table is asked to show by. */
export const SpellPropertyId = {
  Name: NAME_PROPERTY.id,
  Rank: 'rank',
  Traditions: 'traditions',
  Cast: 'cast',
  Range: 'range',
  AreaTargets: 'areaTargets',
  Duration: 'duration',
  Save: 'save',
  Traits: TRAITS_PROPERTY.id,
  Source: SOURCE_PROPERTY.id,
} as const;

export type SpellPropertyId = ValueOf<typeof SpellPropertyId>;

/** What casting costs: one cost, a variable one when the caster picks, or a time counted in minutes or more. */
function castKind(cast: ReadonlyArray<CastActions>): ActionKind {
  const [only] = cast;

  if (cast.length !== 1 || only === undefined) {
    return cast.length === 0 ? ActionKind.Passive : ActionKind.Variable;
  }

  return only === CastActions.Time ? ActionKind.Time : only;
}

/** The area when the spell has one, else who it targets, as message keys. */
function areaOrTargets(spell: SpellFacts): ReadonlyArray<string> {
  return spell.area === AreaValue.None
    ? spell.targets.filter((target) => target !== TargetValue.None).map((target) => TARGET_MESSAGES[target])
    : [AREA_MESSAGES[spell.area]];
}

/** Cantrips sort before rank 1. */
const RANK_PROPERTY: PropertyDescriptor<SpellFacts, unknown, SpellPropertyId> = {
  id: SpellPropertyId.Rank,
  label: SpellPickerMessage.Rank,
  kind: PropertyKindId.Number,
  value: (spell) => (spell.cantrip ? 0 : spell.rank),
  cell: SpellRankCell,
  width: 'sm',
};

const TRADITIONS_PROPERTY: PropertyDescriptor<SpellFacts, unknown, SpellPropertyId> = fromFacet(
  TRADITION_FACET,
  (spell) => spell.traditions,
  {
    id: SpellPropertyId.Traditions,
    label: SpellPickerMessage.Traditions,
    sortable: false,
    width: 'sm',
  },
);

const CAST_PROPERTY: PropertyDescriptor<SpellFacts, unknown, SpellPropertyId> = {
  id: SpellPropertyId.Cast,
  label: SpellPickerMessage.Cast,
  kind: RulesPropertyKindId.ActionCost,
  value: (spell) => castKind(spell.cast),
  sortable: false,
  width: 'sm',
};

const RANGE_PROPERTY: PropertyDescriptor<SpellFacts, unknown, SpellPropertyId> = fromFacet(
  RANGE_FACET,
  (spell) => spell.range,
  {
    id: SpellPropertyId.Range,
    label: SpellPickerMessage.Range,
    sortable: false,
    width: 'sm',
  },
);

const AREA_TARGETS_PROPERTY: PropertyDescriptor<SpellFacts, unknown, SpellPropertyId> = {
  id: SpellPropertyId.AreaTargets,
  label: SpellPickerMessage.AreaTargets,
  kind: RulesPropertyKindId.FacetLabels,
  value: areaOrTargets,
  sortable: false,
  width: 'sm',
};

const DURATION_PROPERTY: PropertyDescriptor<SpellFacts, unknown, SpellPropertyId> = fromFacet(
  DURATION_FACET,
  (spell) => spell.duration,
  {
    id: SpellPropertyId.Duration,
    label: SpellPickerMessage.Duration,
    sortable: false,
    width: 'sm',
  },
);

/** What it is rolled against; nothing when it is not. */
const SAVE_PROPERTY: PropertyDescriptor<SpellFacts, unknown, SpellPropertyId> = fromFacet(
  DEFENSE_FACET,
  (spell) => spell.defense.filter((defense) => defense !== DefenseValue.None),
  { id: SpellPropertyId.Save, label: SpellPickerMessage.Save, sortable: false, width: 'sm' },
);

/** Traits with a rarity above common first, which the common traits do not show. */
const SPELL_TRAITS_PROPERTY: PropertyDescriptor<SpellFacts, unknown, SpellPropertyId> = {
  ...TRAITS_PROPERTY,
  cell: RarityTraitsCell,
};

/**
 * What a spell has, in the order a table lists it: its name, rank, how it is cast and what it does, then traits and
 * source. A table picks the ids it shows, so a new property is one entry here.
 */
export const SPELL_PROPERTIES: ReadonlyArray<PropertyDescriptor<SpellFacts, unknown, SpellPropertyId>> = [
  NAME_PROPERTY,
  RANK_PROPERTY,
  TRADITIONS_PROPERTY,
  CAST_PROPERTY,
  RANGE_PROPERTY,
  AREA_TARGETS_PROPERTY,
  DURATION_PROPERTY,
  SAVE_PROPERTY,
  SPELL_TRAITS_PROPERTY,
  SOURCE_PROPERTY,
];

/** The columns the spell picker shows, in order. */
export const SPELL_PICKER_COLUMNS: ReadonlyArray<SpellPropertyId> = SPELL_PROPERTIES.map(({ id }) => id);
