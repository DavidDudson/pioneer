import { computed } from '@angular/core';
import type { Signal } from '@angular/core';
import { CHARACTER_LEVEL_MAX, SheetMode } from '@pioneer/character/domain';

/** One section of the character sheet: the anchor its heading carries and the message key naming it. */
export interface SheetSection {
  readonly anchor: string;
  readonly headingKey: string;
  /** What the heading message interpolates, when it does. */
  readonly headingParams?: Readonly<Record<string, number>>;
}

/** Every section of the sheet, each on one tab (`SHEET_TAB_SECTIONS`). */
export const SHEET_SECTIONS = {
  identity: { anchor: 'sheet-identity', headingKey: 'character.sheet.identityHeading' },
  deity: { anchor: 'sheet-deity', headingKey: 'character.sheet.deity.heading' },
  attributes: { anchor: 'sheet-attributes', headingKey: 'character.sheet.attributesHeading' },
  skills: { anchor: 'sheet-skills', headingKey: 'character.sheet.skillsHeading' },
  /** The side panel of the character's conditions (#1525). */
  conditions: { anchor: 'sheet-conditions', headingKey: 'character.sheet.conditions.label' },
  strikes: { anchor: 'sheet-strikes', headingKey: 'character.sheet.strikesHeading' },
  /** What the character can do now and ever, in the tab's mode (#353). */
  actions: { anchor: 'sheet-actions', headingKey: 'character.sheet.actionsHeading' },
  /** The animal companions the character's feats grant. */
  companions: { anchor: 'sheet-companions', headingKey: 'character.sheet.companions.heading' },
  /** The character's animal companions, each as its stat block. */
  companion: { anchor: 'sheet-companion', headingKey: 'character.sheet.companion.heading' },
  /** The character's familiar, as its stat block. */
  familiar: { anchor: 'sheet-familiar', headingKey: 'character.sheet.familiar.heading' },
  languages: { anchor: 'sheet-languages', headingKey: 'character.sheet.languagesHeading' },
  /** What the character is doing while exploring (#501). */
  explorationActivity: { anchor: 'sheet-exploration-activity', headingKey: 'character.sheet.exploration.heading' },
  /** The environments the character is in, and what they forbid (#684). */
  environments: { anchor: 'sheet-environments', headingKey: 'character.sheet.environments.heading' },
  roleplay: { anchor: 'sheet-roleplay', headingKey: 'character.sheet.roleplay.heading' },
  choices: { anchor: 'sheet-choices', headingKey: 'character.sheet.choicesHeading' },
  timeline: { anchor: 'sheet-timeline', headingKey: 'character.sheet.timelineHeading' },
  spellcasting: { anchor: 'sheet-spellcasting', headingKey: 'character.sheet.spellcastingHeading' },
  feats: { anchor: 'sheet-feats', headingKey: 'character.sheet.featsHeading' },
  /** The homebrew packs the character uses, chosen by its owner or by its campaign. */
  packs: { anchor: 'sheet-packs', headingKey: 'character.sheet.packsHeading' },
  /** The variant rules the character uses, chosen by its owner or by its campaign (ADR-0061). */
  variantRules: { anchor: 'sheet-variant-rules', headingKey: 'character.sheet.variantRulesHeading' },
  /** The inventory limits the character is held to, set by its owner or by its campaign (ADR-0064). */
  ruleLimits: { anchor: 'sheet-rule-limits', headingKey: 'character.sheet.ruleLimitsHeading' },
  /** What the player or GM changed by hand in the character's statistics, and why. */
  overrides: { anchor: 'sheet-overrides', headingKey: 'character.sheet.overridesHeading' },
  /** Named bundles of adjust lines the player or GM switches on and off, with the reason for them. */
  customEffects: { anchor: 'sheet-custom-effects', headingKey: 'character.sheet.customEffectsHeading' },
  /** The rituals the character knows, learned and forgotten here (#516). */
  knownRituals: { anchor: 'sheet-known-rituals', headingKey: 'character.sheet.knownRitualsHeading' },
  /** The permanent boons the character carries, whose rules are in play for good (#511). */
  boons: { anchor: 'sheet-boons', headingKey: 'character.sheet.boonsHeading' },
  inventory: { anchor: 'sheet-inventory', headingKey: 'character.sheet.inventory.heading' },
  /** Rest, daily preparations, Refocus and start of session (#347). */
  rest: { anchor: 'sheet-rest', headingKey: 'character.sheet.rest.heading' },
  /** Earn Income: work a task for pay. */
  income: { anchor: 'sheet-income', headingKey: 'character.sheet.income.heading' },
  /** Retraining: swap a feat, skill increase, spell or class choice over days. */
  retraining: { anchor: 'sheet-retraining', headingKey: 'character.sheet.retraining.heading' },
  /** The formula book: the items the character can craft. */
  formulaBook: { anchor: 'sheet-formula-book', headingKey: 'character.sheet.formulaBook.heading' },
  /** Crafting: turn a formula into an item over days of work. */
  crafting: { anchor: 'sheet-crafting', headingKey: 'character.sheet.crafting.heading' },
  /** The shop. */
  downtime: { anchor: 'sheet-downtime', headingKey: 'character.sheet.downtimeHeading' },
} as const satisfies Readonly<Record<string, SheetSection>>;

/** The level whose tab holds the base character: what has no level of its own. */
export const BASE_LEVEL = 0;

/** The level tab for `level`: level 0 is the base character, the rest are the character's levels. */
function levelSection(level: number): SheetSection {
  return level === BASE_LEVEL
    ? { anchor: `sheet-level-${level}`, headingKey: 'character.sheet.levels.base' }
    : { anchor: `sheet-level-${level}`, headingKey: 'character.sheet.levels.level', headingParams: { level } };
}

/** The Plan tab's level tabs in order: level 0, then 1 to 20. Each is a route below the tab's. */
export const SHEET_LEVELS: ReadonlyArray<SheetSection> = Array.from(
  { length: CHARACTER_LEVEL_MAX - BASE_LEVEL + 1 },
  (_unused, index) => levelSection(BASE_LEVEL + index),
);

/** The level a route's section path names (`level-5`), or undefined when it names none. */
export function levelOfPath(path: string | undefined): number | undefined {
  const level = SHEET_LEVELS.findIndex((section) => sectionPath(section) === path);

  return level === -1 ? undefined : BASE_LEVEL + level;
}

/**
 * Each tab's sections in page order, for its section tabs (play-and-campaigns.md, Sheet modes). Later stories add
 * theirs: crafting, income and retraining to Downtime.
 */
export const SHEET_TAB_SECTIONS: Readonly<Record<SheetMode, ReadonlyArray<SheetSection>>> = {
  [SheetMode.Plan]: SHEET_LEVELS,
  [SheetMode.Encounter]: [
    SHEET_SECTIONS.strikes,
    SHEET_SECTIONS.actions,
    SHEET_SECTIONS.familiar,
    SHEET_SECTIONS.companion,
    SHEET_SECTIONS.spellcasting,
  ],
  [SheetMode.Exploration]: [
    SHEET_SECTIONS.roleplay,
    SHEET_SECTIONS.explorationActivity,
    SHEET_SECTIONS.actions,
    SHEET_SECTIONS.deity,
    SHEET_SECTIONS.companions,
    SHEET_SECTIONS.languages,
    SHEET_SECTIONS.inventory,
  ],
  [SheetMode.Downtime]: [
    SHEET_SECTIONS.rest,
    SHEET_SECTIONS.actions,
    SHEET_SECTIONS.income,
    SHEET_SECTIONS.retraining,
    SHEET_SECTIONS.formulaBook,
    SHEET_SECTIONS.crafting,
    SHEET_SECTIONS.downtime,
  ],
};

/** One tab of the sheet: its route, below the character's, and the message key naming it. */
export interface SheetTab {
  readonly mode: SheetMode;
  readonly labelKey: string;
}

/** The tabs in order. A tab's path is its mode. */
export const SHEET_TABS: ReadonlyArray<SheetTab> = [
  { mode: SheetMode.Plan, labelKey: 'character.sheet.tabs.plan' },
  { mode: SheetMode.Encounter, labelKey: 'character.sheet.tabs.encounter' },
  { mode: SheetMode.Exploration, labelKey: 'character.sheet.tabs.exploration' },
  { mode: SheetMode.Downtime, labelKey: 'character.sheet.tabs.downtime' },
];

/** The path segment of a section's route below its tab: its anchor without the `sheet-` every anchor starts with. */
export function sectionPath(section: SheetSection): string {
  return section.anchor.replace(/^sheet-/u, '');
}

/** The section a tab's own address opens, by its path. */
export function firstSectionPath(mode: SheetMode): string {
  const [first] = SHEET_TAB_SECTIONS[mode];

  return first === undefined ? mode : sectionPath(first);
}

/**
 * The section of `order` the route names: the first when the route names none, or one this tab has no section by. A
 * tab renders every section and conceals all but this one, so each keeps its state while another is open. None is
 * shown when the route names a side panel.
 */
export function shownSection(
  order: ReadonlyArray<SheetSection>,
  path: Signal<string | undefined>,
): Signal<SheetSection | undefined> {
  return shownSectionOf(() => order, path);
}

/** `shownSection` for a tab whose sections change: some only show while the character has what they hold. */
export function shownSectionOf(
  order: Signal<ReadonlyArray<SheetSection>> | (() => ReadonlyArray<SheetSection>),
  path: Signal<string | undefined>,
): Signal<SheetSection | undefined> {
  return computed(() => {
    const sections = order();

    return panelOfPath(path()) === undefined
      ? (sections.find((section) => sectionPath(section) === path()) ?? sections[0])
      : undefined;
  });
}

/** A side panel of the sheet, on every mode. */
export const SheetPanel = { Skills: 'skills', Conditions: 'conditions', Environments: 'environments' } as const;

export type SheetPanel = (typeof SheetPanel)[keyof typeof SheetPanel];

/** The side panels in order, each as the section whose heading and path it takes. */
export const SHEET_PANELS: ReadonlyArray<SheetSection & { readonly panel: SheetPanel }> = [
  { ...SHEET_SECTIONS.skills, panel: SheetPanel.Skills },
  { ...SHEET_SECTIONS.conditions, panel: SheetPanel.Conditions },
  { ...SHEET_SECTIONS.environments, panel: SheetPanel.Environments },
];

/** The side panel a section path names, below the `lg` width where a panel is a route of its own. */
export function panelOfPath(path: string | undefined): SheetPanel | undefined {
  return SHEET_PANELS.find((each) => sectionPath(each) === path)?.panel;
}
