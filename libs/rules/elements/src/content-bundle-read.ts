import type { ContentId, ContentText, JsonValue, MechanicsBundle, NamesBundle } from '@pioneer/rules/sdk';
import type * as z from 'zod';

import type { ContentPack } from './content-pack';
import { ContentPackFile, contentPackFromTrustedContents } from './content-pack-file';
import type { ContentEntry } from './typed-content-entry';

/** A kind's bundles as fetched, before they are read. */
export interface FetchedKind {
  readonly mechanics: unknown;
  readonly names: unknown;
}

/**
 * A kind's entries from its fetched bundles, put back together and read as the `ContentEntry`s the server checked
 * when it built them. A bundle is immutable and public, so it is not checked again here: that was most of the time
 * a sheet spent opening. An entry with no name is still an error, since the files no longer agree.
 */
export function entriesFromBundles(kind: FetchedKind): ReadonlyArray<ContentEntry> {
  // SAFETY: the server checked this bundle when it built it, and a bundle is immutable and public.
  // So its names have this shape.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- server-checked, immutable bundle (see above)
  const names = kind.names as NamesBundle;
  // SAFETY: the server checked this bundle when it built it, and a bundle is immutable and public.
  // So its mechanics have this shape.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- server-checked, immutable bundle (see above)
  const mechanics = kind.mechanics as z.output<typeof MechanicsBundle>;

  // SAFETY: the server checked each assembled entry when it built the bundles, so they are valid entries.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- server-checked, immutable bundle (see above)
  return mechanics.map((entry) => entryFromBundles(entry, names) as ContentEntry);
}

/** An entry as it is put back together, before it is read as a `ContentEntry`. */
interface AssembledEntry {
  readonly id: ContentId;
  readonly name: ContentText;
  readonly description: ReadonlyArray<unknown>;
}

/** An entry put back together from its kind's bundles. Descriptions come with their own bundles (`descriptionFromBundle`). */
function entryFromBundles(mechanicsEntry: { readonly id: ContentId }, entryNames: NamesBundle): AssembledEntry {
  const named = entryNames[mechanicsEntry.id];

  if (named === undefined) {
    throw new Error(`No name for content entry ${mechanicsEntry.id}`);
  }

  return { ...mechanicsEntry, name: named.name, description: [] };
}

/**
 * The `ContentPack` a pack's bundles describe, with just the kinds fetched: each entry is checked as a
 * `ContentEntry` once its name is added back, then filed as `contentPackFromFiles` does. An entry has no description.
 */
export function contentPackFromBundles(packFile: JsonValue, kinds: ReadonlyArray<FetchedKind>): ContentPack {
  return contentPackFromKindEntries(
    packFile,
    kinds.map((kind) => entriesFromBundles(kind)),
  );
}

/**
 * `contentPackFromBundles` over kinds already read (`entriesFromBundles`), one list of entries per kind. Packs built
 * from the same lists share their entry objects.
 */
export function contentPackFromKindEntries(
  packFile: JsonValue,
  kinds: ReadonlyArray<ReadonlyArray<ContentEntry>>,
): ContentPack {
  return contentPackFromTrustedContents({ file: ContentPackFile.parse(packFile), entries: kinds.flat() });
}
