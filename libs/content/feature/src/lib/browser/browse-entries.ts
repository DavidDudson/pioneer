import type { ContentEntry, ContentRegistry } from '@pioneer/rules/rule-elements';

import { registryEntries } from '../entry/entry-lookup';
import type { BrowseKind } from './browse-kinds';

/** The entries of `kinds` in the registry's packs. A later pack's entry of the same id wins, as in the registry. */
export function entriesOf(registry: ContentRegistry, kinds: ReadonlyArray<BrowseKind>): ReadonlyArray<ContentEntry> {
  const held = registryEntries(registry).filter((entry) => kinds.some((kind) => kind === entry.kind));

  return [...new Map(held.map((entry) => [entry.id, entry])).values()];
}
