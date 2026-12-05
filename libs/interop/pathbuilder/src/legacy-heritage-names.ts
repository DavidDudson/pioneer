/**
 * Pre-remaster heritage names and the remaster name that replaced them, from the same Archives of Nethys replacements
 * as the item and spell names (`content/aon/supersedes`). Only renames whose target our packs load.
 */
export const LEGACY_HERITAGE_NAMES: ReadonlyArray<readonly [legacy: string, remaster: string]> = [
  ['Ant Gnoll', 'Ant Kholo'],
  ['Cavern Kobold', 'Cavernstalker Kobold'],
  ['Great Gnoll', 'Great Kholo'],
  ['Poisonhide Grippli', 'Poisonhide Tripkee'],
  ['Skilled Heritage', 'Skilled Human'],
  ['Snaptongue Grippli', 'Snaptongue Tripkee'],
  ['Spellscale Kobold', 'Spellhorn Kobold'],
  ['Stickytoe Grippli', 'Stickytoe Tripkee'],
  ['Sweetbreath Gnoll', 'Sweetbreath Kholo'],
  ['Versatile Heritage', 'Versatile Human'],
  ['Windweb Grippli', 'Windweb Tripkee'],
  ['Witch Gnoll', 'Witch Kholo'],
];
