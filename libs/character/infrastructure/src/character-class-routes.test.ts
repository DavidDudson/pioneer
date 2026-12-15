import { describe, expect, test } from 'bun:test';

import { CharacterService, InMemoryCharacterRepository } from '@pioneer/character/application';
import { PatchedCharacterSheet } from '@pioneer/character/domain';
import {
  humanAncestryId,
  languageDwarfId,
  languageFixtureId,
  languageFixtures,
  playerCoreClasses,
  playerCoreClassId,
  playerCoreId,
  skillFixtureId,
  skillFixtures,
} from '@pioneer/character/domain/testing';
import type { ContentSource } from '@pioneer/rules/rule-elements';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { ContentKind, NamespaceKind, SlotKey } from '@pioneer/rules/sdk';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import type { Problem } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { characterRoutes } from './character-routes';

const amiri = UserId.parse(newId());

/** Amiri's client over the character routes, with her new character's id and a slot picker. */
interface Table {
  readonly web: RouteClient;
  readonly id: string;
  /** Selects `selection` in `slot` at `version`. */
  readonly select: (version: number, slot: string, selection: string) => Promise<Response>;
}

/** The part of a created character these tests need. */
interface Created {
  readonly id: string;
}

/** Amiri creates a character of `ancestry` over `content`. */
async function seat(content: ContentSource, name: string, ancestry: string): Promise<Table> {
  const service = new CharacterService(new InMemoryCharacterRepository(), content, fixedClock('2026-10-07T10:00:00Z'));
  const api = new Elysia().use(problemHandler).use(characterRoutes(service, new FakeAuthenticator()));
  const web = routeClient(api);
  const response = await web.send('POST', '/characters', { as: amiri, body: { name, ancestry } });

  // SAFETY: Response.json() is typed any.
  // This route's body has the shape its contract gives, and the test reads only the fields named here.
  const { id } = (await response.json()) as Created;

  const select = async (version: number, slot: string, selection: string): Promise<Response> =>
    web.send('PATCH', `/characters/${id}`, {
      as: amiri,
      body: { expectedVersion: version, patch: { field: 'selectSlot', slot, selection } },
    });

  return { web, id, select };
}

/** The sheet a successful selection answers with. */
async function sheetOf(response: Response): Promise<PatchedCharacterSheet> {
  return PatchedCharacterSheet.parse(await response.json());
}

const namespaces = new ContentPackBuilder().withId('core-rules').withNamespace('item', NamespaceKind.Known).build();

describe('character routes: the class', () => {
  test('a class opens its subclass slot; a class change keeps the subclass pick, hidden, and clears nothing', async () => {
    const { select } = await seat(fixedContent(namespaces, playerCoreClasses()), 'Kyra', humanAncestryId);

    const cloistered = playerCoreId(ContentKind.ClassFeature, 'cloistered-cleric');
    // The Doctrine feature's first rule element is its ChoiceSet.
    const doctrine = SlotKey.parse(`${playerCoreId(ContentKind.ClassFeature, 'doctrine')}:0`);

    const asCleric = await sheetOf(await select(1, 'class', playerCoreClassId('cleric')));
    expect(asCleric.slots.find((slot) => slot.key === doctrine)).toMatchObject({
      status: 'open',
      subject: { kind: 'choice', entryName: 'Doctrine' },
    });

    const withDoctrine = await sheetOf(await select(2, doctrine, cloistered));
    expect(withDoctrine.slots.find((slot) => slot.key === doctrine)).toMatchObject({
      status: 'filled',
      selectionName: 'Cloistered Cleric',
    });

    const asWizard = await sheetOf(await select(3, 'class', playerCoreClassId('wizard')));
    expect(asWizard.cleared).toEqual([]);
    expect(String(asWizard.character.document.build.choices[doctrine])).toBe(cloistered);
    expect(asWizard.slots.find((slot) => slot.key === doctrine)).toMatchObject({ status: 'hidden' });
  });
});

describe('character routes: skills', () => {
  test("a class's trained skill slots take a skill once; one already trained is refused", async () => {
    const content = fixedContent(namespaces, playerCoreClasses(), skillFixtures());
    const { select } = await seat(content, 'Kyra', humanAncestryId);
    await select(1, 'class', playerCoreClassId('fighter'));

    const sheet = await sheetOf(await select(2, 'skill-training:1:0', skillFixtureId('athletics')));
    expect(sheet.slots.find((slot) => slot.key === 'skill-training:1:0')).toMatchObject({
      status: 'filled',
      subject: { kind: 'skill', source: 'training', level: 1 },
      selectionName: 'Athletics',
    });

    const again = await select(3, 'skill-training:1:1', skillFixtureId('athletics'));
    expect(again.status).toBe(422);
    // SAFETY: Response.json() is typed any; a refused request's body is the Problem the problem handler writes.
    const { issues } = (await again.json()) as Problem;
    expect(issues).toStrictEqual([
      { path: ['patch', 'selection'], message: { key: 'character.validation.skillTrained' } },
    ]);
  });
});

describe('character routes: languages', () => {
  test("the ancestry's language slot takes a language once; one already known is refused", async () => {
    const { select } = await seat(fixedContent(languageFixtures()), 'Harsk', languageDwarfId);

    const known = await select(1, 'language:1:0', languageFixtureId('dwarven'));
    expect(known.status).toBe(422);
    // SAFETY: Response.json() is typed any; a refused request's body is the Problem the problem handler writes.
    const { issues } = (await known.json()) as Problem;
    expect(issues).toStrictEqual([
      { path: ['patch', 'selection'], message: { key: 'character.validation.languageKnown' } },
    ]);

    const sheet = await sheetOf(await select(1, 'language:1:0', languageFixtureId('goblin')));
    expect(sheet.slots.find((slot) => slot.key === 'language:1:0')).toMatchObject({
      status: 'filled',
      subject: { kind: 'language', level: 1 },
      selectionName: 'Goblin',
    });
  });
});
