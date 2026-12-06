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
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/elements/testing';
import { ContentKind, NamespaceKind, SlotKey } from '@pioneer/rules/sdk';
import type { JsonObject } from '@pioneer/rules/sdk/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import type { Problem } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { actingAs, FakeAuthenticator } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import type { AnyElysia } from 'elysia';

import { characterRoutes } from './character-routes';

const amiri = UserId.parse(newId());

function request(method: string, path: string, body: JsonObject): Request {
  return new Request(`http://localhost${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...actingAs(amiri) },
    body: JSON.stringify(body),
  });
}

/** The part of a created character these tests need. */
interface Created {
  readonly id: string;
}

async function created(api: AnyElysia): Promise<Created> {
  const response = await api.handle(request('POST', '/characters', { name: 'Kyra', ancestry: humanAncestryId }));

  // SAFETY: Response.json() is typed any.
  // This route's body has the shape its contract gives, and the test reads only the fields named here.
  return (await response.json()) as Created;
}

describe('character routes: the class', () => {
  test('a class opens its subclass slot; a class change keeps the subclass pick, hidden, and clears nothing', async () => {
    const namespaces = new ContentPackBuilder().withId('core-rules').withNamespace('item', NamespaceKind.Known).build();
    const content = fixedContent(namespaces, playerCoreClasses());

    const service = new CharacterService(
      new InMemoryCharacterRepository(),
      content,
      fixedClock('2026-10-07T10:00:00Z'),
    );

    const api = new Elysia().use(problemHandler).use(characterRoutes(service, new FakeAuthenticator()));
    const { id } = await created(api);

    const select = (version: number, slot: string, selection: string): Request =>
      request('PATCH', `/characters/${id}`, {
        expectedVersion: version,
        patch: { field: 'selectSlot', slot, selection },
      });

    const sheetAfter = async (edit: Request): Promise<PatchedCharacterSheet> => {
      const response = await api.handle(edit);

      return PatchedCharacterSheet.parse(await response.json());
    };

    const cloistered = playerCoreId(ContentKind.ClassFeature, 'cloistered-cleric');
    // The Doctrine feature's first rule element is its ChoiceSet.
    const doctrine = SlotKey.parse(`${playerCoreId(ContentKind.ClassFeature, 'doctrine')}:0`);

    const asCleric = await sheetAfter(select(1, 'class', playerCoreClassId('cleric')));
    expect(asCleric.slots.find((slot) => slot.key === doctrine)).toMatchObject({
      status: 'open',
      subject: { kind: 'choice', entryName: 'Doctrine' },
    });

    const withDoctrine = await sheetAfter(select(2, doctrine, cloistered));
    expect(withDoctrine.slots.find((slot) => slot.key === doctrine)).toMatchObject({
      status: 'filled',
      selectionName: 'Cloistered Cleric',
    });

    const asWizard = await sheetAfter(select(3, 'class', playerCoreClassId('wizard')));
    expect(asWizard.cleared).toEqual([]);
    expect(String(asWizard.character.document.build.choices[doctrine])).toBe(cloistered);
    expect(asWizard.slots.find((slot) => slot.key === doctrine)).toMatchObject({ status: 'hidden' });
  });
});

describe('character routes: skills', () => {
  test("a class's trained skill slots take a skill once; one already trained is refused", async () => {
    const namespaces = new ContentPackBuilder().withId('core-rules').withNamespace('item', NamespaceKind.Known).build();
    const content = fixedContent(namespaces, playerCoreClasses(), skillFixtures());

    const service = new CharacterService(
      new InMemoryCharacterRepository(),
      content,
      fixedClock('2026-10-11T10:00:00Z'),
    );

    const api = new Elysia().use(problemHandler).use(characterRoutes(service, new FakeAuthenticator()));
    const { id } = await created(api);

    const select = (version: number, slot: string, selection: string): Request =>
      request('PATCH', `/characters/${id}`, {
        expectedVersion: version,
        patch: { field: 'selectSlot', slot, selection },
      });

    await api.handle(select(1, 'class', playerCoreClassId('fighter')));

    const trained = await api.handle(select(2, 'skill-training:1:0', skillFixtureId('athletics')));
    const sheet = PatchedCharacterSheet.parse(await trained.json());
    expect(sheet.slots.find((slot) => slot.key === 'skill-training:1:0')).toMatchObject({
      status: 'filled',
      subject: { kind: 'skill', source: 'training', level: 1 },
      selectionName: 'Athletics',
    });

    const again = await api.handle(select(3, 'skill-training:1:1', skillFixtureId('athletics')));
    expect(again.status).toBe(422);
    // SAFETY: Response.json() is typed any; a refused request's body is the Problem the problem handler writes.
    expect(((await again.json()) as Problem).issues).toStrictEqual([
      { path: ['patch', 'selection'], message: { key: 'character.validation.skillTrained' } },
    ]);
  });
});

describe('character routes: languages', () => {
  test("the ancestry's language slot takes a language once; one already known is refused", async () => {
    const service = new CharacterService(
      new InMemoryCharacterRepository(),
      fixedContent(languageFixtures()),
      fixedClock('2026-10-11T10:00:00Z'),
    );

    const api = new Elysia().use(problemHandler).use(characterRoutes(service, new FakeAuthenticator()));
    const response = await api.handle(request('POST', '/characters', { name: 'Harsk', ancestry: languageDwarfId }));
    // SAFETY: Response.json() is typed any.
    // This route's body has the shape its contract gives, and the test reads only the fields named here.
    const { id } = (await response.json()) as Created;

    const select = (version: number, slot: string, selection: string): Request =>
      request('PATCH', `/characters/${id}`, {
        expectedVersion: version,
        patch: { field: 'selectSlot', slot, selection },
      });

    const known = await api.handle(select(1, 'language:1:0', languageFixtureId('dwarven')));
    expect(known.status).toBe(422);
    // SAFETY: Response.json() is typed any; a refused request's body is the Problem the problem handler writes.
    expect(((await known.json()) as Problem).issues).toStrictEqual([
      { path: ['patch', 'selection'], message: { key: 'character.validation.languageKnown' } },
    ]);

    const picked = await api.handle(select(1, 'language:1:0', languageFixtureId('goblin')));
    const sheet = PatchedCharacterSheet.parse(await picked.json());
    expect(sheet.slots.find((slot) => slot.key === 'language:1:0')).toMatchObject({
      status: 'filled',
      subject: { kind: 'language', level: 1 },
      selectionName: 'Goblin',
    });
  });
});
