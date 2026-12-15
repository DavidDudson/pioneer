import { describe, expect, test } from 'bun:test';

import { triggerMatches } from '@pioneer/rules/catalog';
import { ContentEntryFile } from '@pioneer/rules/rule-elements';
import { contentId, EntrySlug, PackId } from '@pioneer/rules/sdk';

import type { JsonObject, JsonValue } from './entry-json.ts';
import { enrichTriggerFile } from './trigger-enrichment.ts';

const PACK = 'player-core';
const prose = (words: string): Array<JsonValue> => [{ type: 'paragraph', content: [{ type: 'text', text: words }] }];

/** A Player Core entry's JSON, as a pack file holds it. */
function entry(name: string, kind: string, data: JsonObject): object {
  const slug = `${kind}:${name}`;

  const base = {
    id: contentId(PackId.parse(PACK), EntrySlug.parse(slug)),
    pack: PACK,
    slug,
    kind,
    name,
    rarity: 'common',
    traits: [],
    sources: [{ kind: 'book', book: 'player-core', page: 1 }],
    description: [],
    rules: [],
  };

  return kind === 'action' ? { ...base, data } : { ...base, level: 1, data };
}

/** A free action as a pack file holds it, with the words of its trigger. */
interface FreeActionJson extends JsonObject {
  readonly cost: string;
  readonly trigger: ReadonlyArray<JsonValue>;
}

const free = (words: string): FreeActionJson => ({ cost: 'free', trigger: prose(words) });
const TURN_START = { event: 'turn-start' };
const FOCUS = { event: 'cast-spell', predicate: { nodes: ['item:trait:focus'], roots: [0] } };

/** The file after the pass, with matches read from its own entries. */
function enrich(file: ReadonlyArray<object>): ReadonlyArray<unknown> | undefined {
  const matches = triggerMatches(ContentEntryFile.parse(file), new Map());

  return enrichTriggerFile(file, new Map(matches.map((match) => [match.entry, match.triggerEvent])));
}

describe('trigger enrichment', () => {
  test('sets the event on matched actions and on the action a feat is', () => {
    const steady = entry('steady', 'action', free('Your turn begins.'));
    const focused = entry('focused', 'feat', { category: 'class', action: free('You cast a focus spell.') });

    expect(enrich([steady, focused])).toStrictEqual([
      entry('steady', 'action', { ...free('Your turn begins.'), triggerEvent: TURN_START }),
      entry('focused', 'feat', {
        category: 'class',
        action: { ...free('You cast a focus spell.'), triggerEvent: FOCUS },
      }),
    ]);
  });

  test('leaves unmatched and corrected entries as they were', () => {
    const corrected = entry('corrected', 'action', {
      ...free('Your turn begins.'),
      triggerEvent: { event: 'turn-end' },
    });

    const unmatched = entry('unmatched', 'action', free('An ally is about to use an action.'));
    const steady = entry('steady', 'action', free('Your turn begins.'));

    const enriched = enrich([corrected, unmatched, steady]);

    expect(enriched?.[0]).toBe(corrected);
    expect(enriched?.[1]).toBe(unmatched);
    expect(enrich([corrected, unmatched])).toBeUndefined();
  });
});
