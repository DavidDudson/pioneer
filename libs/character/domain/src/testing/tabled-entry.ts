import { tabledRule } from '@pioneer/rules/sdk';
import type { ContentEntry } from '@pioneer/rules/sdk';

/** A content entry as a pack file holds it: the rules' predicates are node tables. */
export interface TabledEntry extends Omit<ContentEntry, 'rules'> {
  readonly rules: ReadonlyArray<unknown>;
}

/** `entry` written the way the pack files are, for the file parser to read back. */
export function tabledEntry(entry: ContentEntry): TabledEntry {
  return { ...entry, rules: entry.rules.map((rule) => tabledRule(rule)) };
}
