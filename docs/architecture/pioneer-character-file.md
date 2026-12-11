# The Pioneer character file

A Pioneer character file is a JSON backup of one character. It moves a character between servers, keeps a copy
outside Pioneer and is what a bug report carries as its snapshot. The decisions behind it are
[ADR-0056](../adr/0056-pioneer-character-file-format.md) and
[ADR-0059](../adr/0059-pioneer-files-embed-the-homebrew-they-use.md); the code is `libs/interop/pioneer`.

## Shape

```json
{
  "format": "pioneer-character",
  "formatVersion": 1,
  "character": { "schemaVersion": 6, "name": "…" },
  "homebrew": []
}
```

- `format` is always `pioneer-character`. Anything else is not a Pioneer file.
- `formatVersion` is the version of the file's own shape: the envelope and how references are written.
- `character` is the stored character document without `id` and `ownerId`. It holds the character's inputs and
  nothing derived ([ADR-0004](../adr/0004-store-inputs-not-derived-values.md)).
- `homebrew` is optional. It is present only when the character uses homebrew content.

## Content references

Wherever the document holds a content id (choices, spell access, inventory items and their runes, conditions, links
inside notes, appearance and personality) the file holds a reference instead:

```json
{ "source": "player-core", "slug": "ancestry:human" }
```

`source` is the pack id and `slug` names the kind and the entry
([ADR-0034](../adr/0034-entry-slugs-name-their-kind.md)). Reading hashes the pair back to the id, so an import needs no
content registry. A reference to a pack the server has not loaded imports as an id that resolves to nothing: the
character keeps the choice and the sheet flags it, and nothing is deleted.

## Versions

The file carries two versions with separate rules:

| Version                   | Changes when                                        | Newer than the reader       | Older than the reader                    |
| ------------------------- | --------------------------------------------------- | --------------------------- | ---------------------------------------- |
| `formatVersion`           | A file written before could no longer be read as is | Refused (`newer-format`)    | Read as it is                            |
| `character.schemaVersion` | The character document gains or changes a field     | Refused (`newer-character`) | Upgraded by the document's upgrade chain |

A new character field is a new schema version, never a new format version, so files written earlier keep importing.

## What export leaves out

- `id` and `ownerId`: an import always makes a new character owned by the importer.
- The campaign link and campaign events. A condition's `appliedBy` names an event that exists only in its campaign, so
  it is dropped.
- Anything derived. The importer's engine works every statistic out again.
- Official content. Only references to it are written.

An id that no loaded pack or readable homebrew pack can name fails the export rather than writing a reference nothing
could read. Only the character's owner can export today.

## Homebrew

When the character uses homebrew, `homebrew` lists each pack with its manifest (id, title, publisher, licence) and the
entries the character references, with their sources. On import:

- A pack id the server does not have becomes a new private pack of the importer.
- A pack the importer owns gains the entries it lacks.
- Another user's pack, or an official one, is never changed. Identical entries are reused and the rest are clashes.

A clash is reported, never written. The character still imports and its reference resolves to what the server
already holds.

## Import and preview

Both endpoints take the file as the JSON body and need a signed-in user:

- `POST /characters/import/pioneer/preview` reads the file and saves nothing. It answers the character's name and level,
  the content no loaded pack has, and what would happen to each embedded homebrew pack and entry.
- `POST /characters/import/pioneer` reads the file again, plans again and creates the character. It never trusts a
  preview.

A file that is not JSON, not a Pioneer file or not a valid character is a 422 with a message key. A newer version is
refused as above. A request body over 5 MiB is a 413 before it is read, and the import page says so when a chosen
file is too large.
