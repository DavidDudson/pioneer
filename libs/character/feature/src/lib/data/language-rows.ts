import { languageContent } from '@pioneer/character/domain';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentId, ContentKind, Rarity } from '@pioneer/rules/sdk';
import type { SourceRef } from '@pioneer/rules/sdk';
import type { LanguagePickerRow } from '@pioneer/rules/ui';

/** A language the next open slot offers, as the server read it. */
export interface OfferedLanguage {
  readonly id: string;
  readonly name: string;
}

/** What the language rows read besides the content: the languages the character knows, by id. */
export interface LanguageRowReads {
  readonly known: ReadonlySet<string>;
}

/** The sources of each language entry, by registry: a registry's packs never change once loaded. */
const SOURCES = new WeakMap<ContentRegistry, ReadonlyMap<ContentId, ReadonlyArray<SourceRef>>>();

function sourcesOf(registry: ContentRegistry): ReadonlyMap<ContentId, ReadonlyArray<SourceRef>> {
  const read =
    SOURCES.get(registry) ??
    new Map(
      registry.packs.flatMap((pack) =>
        pack.otherEntries.flatMap((entry): Array<[ContentId, ReadonlyArray<SourceRef>]> =>
          entry.kind === ContentKind.Language ? [[entry.id, entry.sources]] : [],
        ),
      ),
    );

  SOURCES.set(registry, read);

  return read;
}

/**
 * The rows of the language picker: each language the next slot offers with its rarity and script, whether the character
 * knows it and where it comes from. A language the loaded packs don't define reads as common with no script or source.
 */
export function languageRows(
  registry: ContentRegistry,
  offered: ReadonlyArray<OfferedLanguage>,
  { known }: LanguageRowReads,
): ReadonlyArray<LanguagePickerRow> {
  const defined = new Map(languageContent(registry).languages.map((each) => [String(each.id), each]));
  const sources = sourcesOf(registry);

  return offered.map(({ id, name }): LanguagePickerRow => {
    const content = ContentId.safeParse(id);

    return {
      id,
      name,
      rarity: defined.get(id)?.rarity ?? Rarity.Common,
      script: defined.get(id)?.script,
      known: known.has(id),
      sources: (content.success ? sources.get(content.data) : undefined) ?? [],
      disabledReason: undefined,
    };
  });
}
