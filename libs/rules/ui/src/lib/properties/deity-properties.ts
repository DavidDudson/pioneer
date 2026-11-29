import type { PropertyDescriptor } from '@pioneer/frontier/data';
import type { ValueOf } from '@pioneer/shared/kernel';

import { DeityPickerMessage } from '../deity-picker/deity-picker-messages';
import { DEITY_DOMAIN_MESSAGES, DIVINE_FONT_MESSAGES, sanctificationMessage } from '../deity/deity-messages';
import type { Chip } from '../picker-cells/chip-list/chip-list.component';
import { NAME_PROPERTY, SOURCE_PROPERTY } from './common-properties';
import type { DeityFacts } from './deity-facts';
import { RulesPropertyKindId } from './rules-property-kinds';

/** The ids of a deity's properties, which a table is asked to show by. */
export const DeityPropertyId = {
  Name: NAME_PROPERTY.id,
  Sanctification: 'sanctification',
  Font: 'font',
  Domains: 'domains',
  FavoredWeapon: 'favoredWeapon',
  Skill: 'skill',
  EdictsAnathema: 'edictsAnathema',
  Source: SOURCE_PROPERTY.id,
} as const;

export type DeityPropertyId = ValueOf<typeof DeityPropertyId>;

const chips = (labels: ReadonlyArray<string>): ReadonlyArray<Chip> => labels.map((label): Chip => ({ label }));

const SANCTIFICATION_PROPERTY: PropertyDescriptor<DeityFacts, unknown, DeityPropertyId> = {
  id: DeityPropertyId.Sanctification,
  label: DeityPickerMessage.Sanctification,
  kind: RulesPropertyKindId.FacetLabels,
  value: (deity) => (deity.sanctification === undefined ? [] : [sanctificationMessage(deity.sanctification)]),
  sortable: false,
  width: 'sm',
};

const FONT_PROPERTY: PropertyDescriptor<DeityFacts, unknown, DeityPropertyId> = {
  id: DeityPropertyId.Font,
  label: DeityPickerMessage.Font,
  kind: RulesPropertyKindId.FacetLabels,
  value: (deity) => deity.fonts.map((font) => DIVINE_FONT_MESSAGES[font]),
  sortable: false,
  width: 'sm',
};

const DOMAINS_PROPERTY: PropertyDescriptor<DeityFacts, unknown, DeityPropertyId> = {
  id: DeityPropertyId.Domains,
  label: DeityPickerMessage.Domains,
  kind: RulesPropertyKindId.FacetLabels,
  value: (deity) => deity.domains.map((domain) => DEITY_DOMAIN_MESSAGES[domain]),
  sortable: false,
  width: 'md',
};

const FAVORED_WEAPON_PROPERTY: PropertyDescriptor<DeityFacts, unknown, DeityPropertyId> = {
  id: DeityPropertyId.FavoredWeapon,
  label: DeityPickerMessage.FavoredWeapon,
  kind: RulesPropertyKindId.Chips,
  value: (deity) => chips(deity.favoredWeapons),
  sortable: false,
  width: 'sm',
};

const SKILL_PROPERTY: PropertyDescriptor<DeityFacts, unknown, DeityPropertyId> = {
  id: DeityPropertyId.Skill,
  label: DeityPickerMessage.Skill,
  kind: RulesPropertyKindId.Chips,
  value: (deity) => chips(deity.skills),
  sortable: false,
  width: 'sm',
};

const EDICTS_ANATHEMA_PROPERTY: PropertyDescriptor<DeityFacts, unknown, DeityPropertyId> = {
  id: DeityPropertyId.EdictsAnathema,
  label: DeityPickerMessage.EdictsAnathema,
  kind: RulesPropertyKindId.Summary,
  value: (deity) => deity.description,
  sortable: false,
  width: 'lg',
};

/**
 * What a deity has, in the order a table lists it: its name, what it grants a cleric, what a follower takes up and
 * lives by, and its source. A table picks the ids it shows, so a new property is one entry here.
 */
export const DEITY_PROPERTIES: ReadonlyArray<PropertyDescriptor<DeityFacts, unknown, DeityPropertyId>> = [
  NAME_PROPERTY,
  SANCTIFICATION_PROPERTY,
  FONT_PROPERTY,
  DOMAINS_PROPERTY,
  FAVORED_WEAPON_PROPERTY,
  SKILL_PROPERTY,
  EDICTS_ANATHEMA_PROPERTY,
  SOURCE_PROPERTY,
];

/** The columns the deity picker shows, in order. */
export const DEITY_PICKER_COLUMNS: ReadonlyArray<DeityPropertyId> = DEITY_PROPERTIES.map(({ id }) => id);
