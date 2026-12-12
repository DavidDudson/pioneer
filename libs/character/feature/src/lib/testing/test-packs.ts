import { FOUNDRY_IMPORTS } from '@pioneer/rules/catalog';
import { specPacks } from '@pioneer/rules/catalog/spec-packs';
import type { PackContents, PackContentsLoader } from '@pioneer/rules/rule-elements';
import type { ContentKind, PackId } from '@pioneer/rules/sdk';

import { CHARACTER_CONTENT_KINDS } from '../data/content-registry-query';

/** The packs imported from Foundry, which the specs cut down. */
const IMPORTED: ReadonlySet<PackId> = new Set(FOUNDRY_IMPORTS.map(({ pack }) => pack));

/** `pack` with only the `kept` kinds, read once like the pack it cuts down. */
function cutDown(pack: PackContentsLoader, kept: ReadonlySet<ContentKind>): PackContentsLoader {
  let contents: Promise<PackContents> | undefined = undefined;

  const cut = async (): Promise<PackContents> => {
    const full = await pack.load();

    return { ...full, entries: full.entries.filter(({ kind }) => kept.has(kind)) };
  };

  return {
    id: pack.id,
    load: async () => {
      contents ??= cut();

      return contents;
    },
  };
}

/**
 * The official packs as the character specs read them: each Foundry import (Player Core, Divine Mysteries) cut down
 * to its ancestries, heritages, backgrounds, classes and class features, so a page under test does not parse its
 * feats, spells, deities and items. Cut from the committed pack at load, so it never drifts from it. A spec that
 * needs a pack beyond `specPacks` passes `officialPacks` (`@pioneer/rules/catalog/official-packs`) instead.
 */
export const TEST_PACKS: ReadonlyArray<PackContentsLoader> = cutTo(CHARACTER_CONTENT_KINDS);

/**
 * The spec packs with each Foundry import cut down to `kinds`: the character kinds and the spells, for the spell
 * pickers.
 */
export function cutTo(kinds: ReadonlyArray<ContentKind>): ReadonlyArray<PackContentsLoader> {
  const kept = new Set(kinds);

  return specPacks.map((pack) => (IMPORTED.has(pack.id) ? cutDown(pack, kept) : pack));
}
