/** What the account keeps by default: the most saved views and presets per table, and the longest name. */
export const DEFAULT_MAX_SAVED = 20;
export const DEFAULT_MAX_NAME_LENGTH = 60;

/** The limits a name is saved under. */
export interface SavedNameLimits {
  readonly maxSaved: number;
  readonly maxNameLength: number;
}

/**
 * Whether `typed` can be saved: it is not blank or too long, and it either replaces a saved name or the list has
 * room. Views and presets share one list, so `names` holds both.
 */
export function canSaveName(typed: string, names: ReadonlyArray<string>, limits: SavedNameLimits): boolean {
  const name = typed.trim();

  return name !== '' && name.length <= limits.maxNameLength && (names.includes(name) || names.length < limits.maxSaved);
}
