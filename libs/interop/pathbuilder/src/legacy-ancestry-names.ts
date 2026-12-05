/**
 * Pre-remaster ancestry names and the remaster name that replaced them, from the same Archives of Nethys replacements
 * as the item and spell names (`content/aon/supersedes`). Only renames whose target our packs load.
 */
export const LEGACY_ANCESTRY_NAMES: ReadonlyArray<readonly [legacy: string, remaster: string]> = [
  ['Gnoll', 'Kholo'],
  ['Grippli', 'Tripkee'],
];
