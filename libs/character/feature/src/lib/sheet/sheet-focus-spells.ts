import { characterFocus, characterGrants, characterInnate, characterSpellcasting } from '@pioneer/character/domain';
import type { Character, SlotContent, SpellOption } from '@pioneer/character/domain';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import type { SpellRank } from '@pioneer/rules/sdk';
import { SpellListMessage } from '@pioneer/rules/ui';
import type { FocusLine, FocusSpellLine, InnateLine, SpellDetailLine, Translate } from '@pioneer/rules/ui';

import { sheetSlotContent } from './sheet-slot-content';
import { sheetSpellDetail } from './sheet-spell-details';
import { spellUse } from './sheet-spell-use';
import type { SpellSpend } from './sheet-spell-use';

/** What a focus line is worded and made castable with: the words of its details, and what casting is checked against. */
export interface FocusWords {
  readonly translate?: Translate | undefined;
  readonly spend?: SpellSpend | undefined;
}

/**
 * The character's focus spells as the sheet lists them (ADR-0050): each focus entry's spells by name, the rank they
 * are cast at and the focus pool; undefined for a character with no focus entry. With `translate` each spell also
 * carries what casting it takes and does at the focus rank (#484), and with `spend` what casting it spends (#355). `registry` must hold the spells, or every entry reads
 * as having none.
 */
export function sheetFocus(
  registry: ContentRegistry,
  character: Character,
  { translate, spend }: FocusWords = {},
): FocusLine | undefined {
  const content = sheetSlotContent(registry);
  const entries = characterSpellcasting(characterGrants(character.document, content));
  const focus = characterFocus(entries, content.spells, character.document.level);

  if (focus.entries.length === 0) {
    return undefined;
  }

  return {
    rank: focus.rank,
    pool: focus.pool,
    entries: focus.entries.map(({ entry, spells }) => {
      const source = content.lookup.entry(entry.origin.entry)?.name ?? entry.origin.entry;

      return {
        key: entry.slug,
        tradition: entry.tradition,
        spells: spells.map((spell) =>
          focusSpellLine({ registry, content, rank: focus.rank, source }, spell, { translate, spend }),
        ),
      };
    }),
  };
}

/** What a focus spell line is read from: the registry it is worded by, its slot content, and the rank it is cast at. */
interface FocusSpellContext {
  readonly registry: ContentRegistry;
  readonly content: SlotContent;
  readonly rank: SpellRank;
  /** The name of the entry that gave the spell. */
  readonly source: string;
}

function focusSpellLine(
  { registry, content, rank, source }: FocusSpellContext,
  { id, name, cantrip }: SpellOption,
  { translate, spend }: FocusWords,
): FocusSpellLine {
  const option = content.spells.anySpell(id);

  const use =
    spend === undefined || option === undefined
      ? undefined
      : spellUse(option, { focus: cantrip ? undefined : true }, spend);

  const detail: SpellDetailLine | undefined =
    translate === undefined
      ? undefined
      : sheetSpellDetail(
          registry,
          {
            id,
            name,
            rank,
            tags: [cantrip ? SpellListMessage.TagCantrip : SpellListMessage.TagFocus],
            source,
          },
          translate,
        );

  return { key: id, id, name, cantrip, detail, use };
}

/**
 * The character's innate spells as the sheet lists them (ADR-0067): each innate entry's spells by name and the rank
 * each is cast at; undefined for a character with no innate entry. With `translate` each spell also carries what casting
 * it takes and does at that rank. `registry` must hold the spells, or every entry reads as having none.
 */
export function sheetInnate(
  registry: ContentRegistry,
  character: Character,
  translate?: Translate,
): InnateLine | undefined {
  const content = sheetSlotContent(registry);
  const entries = characterSpellcasting(characterGrants(character.document, content));
  const innate = characterInnate(entries, content.spells, character.document.level);

  if (innate.length === 0) {
    return undefined;
  }

  return {
    entries: innate.map(({ entry, spells }) => {
      const source = content.lookup.entry(entry.origin.entry)?.name ?? entry.origin.entry;

      return {
        key: entry.slug,
        tradition: entry.tradition,
        spells: spells.map(({ spell: { id, name, cantrip }, rank }) => {
          const detail: SpellDetailLine | undefined =
            translate === undefined
              ? undefined
              : sheetSpellDetail(
                  registry,
                  {
                    id,
                    name,
                    rank,
                    tags: [cantrip ? SpellListMessage.TagCantrip : SpellListMessage.TagInnate],
                    source,
                  },
                  translate,
                );

          return { key: id, id, name, cantrip, detail, rank };
        }),
      };
    }),
  };
}
