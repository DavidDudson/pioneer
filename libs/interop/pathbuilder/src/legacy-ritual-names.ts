/**
 * Pre-remaster ritual names and the remaster name that replaced them, from the same Archives of Nethys replacements
 * as the item and spell names (`content/aon/supersedes`). Only renames whose target our packs load.
 */
export const LEGACY_RITUAL_NAMES: ReadonlyArray<readonly [legacy: string, remaster: string]> = [
  ['Commune with Nature', 'Commune'],
  ["Heroes' Feast", 'Fortifying Brew'],
  ['Legend Lore', 'Collective Memories'],
  ['Planar Ally', 'Planar Servitor'],
  ['Planar Binding', 'Binding Circle'],
  ['Simulacrum', 'Shadow Double'],
  ['Unseen Custodians', 'Phantasmal Custodians'],
  ['Word of Recall', 'Gathering Call'],
];
