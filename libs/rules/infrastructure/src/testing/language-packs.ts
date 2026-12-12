import { packContentsFromFiles } from '@pioneer/rules/rule-elements';
import type { PackContents, PackContentsLoader } from '@pioneer/rules/rule-elements';
import { contentId, ContentLicense, EntrySlug, PackId } from '@pioneer/rules/sdk';

export interface Language {
  readonly slug: string;
  readonly name: string;
  /** Rules text; a language has none unless a test gives it one. */
  readonly text?: string;
  /** The licence of this entry alone; it has its pack's unless a test gives it one. */
  readonly license?: ContentLicense;
}

export const COMMON: Language = { slug: 'common', name: 'Common' };
export const DRACONIC: Language = { slug: 'draconic', name: 'Draconic' };
export const ELVEN: Language = { slug: 'elven', name: 'Elven' };

function languageEntry(pack: string, { slug, name, text, license }: Language): object {
  const entry = {
    id: contentId(PackId.parse(pack), EntrySlug.parse(`language:${slug}`)),
    pack,
    kind: 'language',
    slug: `language:${slug}`,
    name,
    rarity: 'common',
    traits: ['humanoid'],
    sources: [{ kind: 'book', book: 'player-core', page: 89 }],
    description: text === undefined ? [] : [{ type: 'paragraph', content: [{ type: 'text', text }] }],
    rules: [],
    data: {},
  };

  return license === undefined ? entry : { ...entry, license };
}

/** A pack of languages, as its JSON files would hold it. */
export function languagePack(
  pack: string,
  languages: ReadonlyArray<Language>,
  license: ContentLicense = ContentLicense.Homebrew,
): PackContents {
  const packFile = { id: pack, title: 'Test Pack', publisher: 'Pioneer', license };

  return packContentsFromFiles(packFile, [languages.map((language) => languageEntry(pack, language))]);
}

export function loader(contents: PackContents): PackContentsLoader {
  return { id: contents.file.id, load: async (): Promise<PackContents> => contents };
}
