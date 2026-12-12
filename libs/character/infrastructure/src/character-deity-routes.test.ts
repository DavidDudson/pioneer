import { describe, expect, test } from 'bun:test';

import { CharacterService, InMemoryCharacterRepository } from '@pioneer/character/application';
import { CharacterSheet, PatchedCharacterSheet } from '@pioneer/character/domain';
import { humanAncestryId, playerCoreClasses, playerCoreClassId, playerCoreId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { ContentKind, NamespaceKind, SlotKey } from '@pioneer/rules/sdk';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import * as z from 'zod';

import { characterRoutes } from './character-routes';

const amiri = UserId.parse(newId());

const EDICTS = [{ type: 'paragraph', content: [{ type: 'text', text: 'Edicts protect allies' }] }];

const deities = new ContentPackBuilder()
  .withId('deities')
  .withDeity('sarenrae', { sanctification: { modal: 'can', what: ['holy'] }, font: ['heal'], description: EDICTS });

function api(): RouteClient {
  const namespaces = new ContentPackBuilder().withId('core-rules').withNamespace('item', NamespaceKind.Known).build();
  const content = fixedContent(namespaces, playerCoreClasses(), deities.build());
  const service = new CharacterService(new InMemoryCharacterRepository(), content, fixedClock('2026-10-12T10:00:00Z'));

  const routes = characterRoutes(service, new FakeAuthenticator());

  return routeClient(new Elysia().use(problemHandler).use(routes));
}

const CreatedBody = z.object({ id: z.string() });
const AS_AMIRI = { as: amiri };

/** Kyra, newly created by Amiri: her path. */
async function createKyra(web: RouteClient): Promise<string> {
  const created = await web.json('POST', '/characters', {
    ...AS_AMIRI,
    body: { name: 'Kyra', ancestry: humanAncestryId },
  });

  return `/characters/${CreatedBody.parse(created.body).id}`;
}

async function sheetAt(web: RouteClient, path: string): Promise<CharacterSheet> {
  const { body } = await web.json('GET', path, AS_AMIRI);

  return CharacterSheet.parse(body);
}

describe('character routes: the deity', () => {
  test('a pick no loaded pack has puts no deity on the sheet, and reads invalid', async () => {
    const web = api();
    const path = await createKyra(web);
    const gone = new ContentPackBuilder().withId('gone').withDeity('vanished').idOf(ContentKind.Deity, 'vanished');
    const patch = { expectedVersion: 1, patch: { field: 'selectSlot', slot: 'deity', selection: gone } };

    expect(await web.status('PATCH', path, { ...AS_AMIRI, body: patch })).toBe(422);
    const sheet = await sheetAt(web, path);

    expect(sheet.deity).toBeUndefined();
  });

  test('a picked deity is on the sheet with its description, and opens a cleric its divine font', async () => {
    const web = api();
    const path = await createKyra(web);

    const select = async (version: number, slot: string, selection: string): Promise<PatchedCharacterSheet> => {
      const patch = { expectedVersion: version, patch: { field: 'selectSlot', slot, selection } };
      const { body } = await web.json('PATCH', path, { ...AS_AMIRI, body: patch });

      return PatchedCharacterSheet.parse(body);
    };

    const sarenrae = deities.idOf(ContentKind.Deity, 'sarenrae');
    // Divine Font's first rule element is its ChoiceSet.
    const divineFont = SlotKey.parse(`${playerCoreId(ContentKind.ClassFeature, 'divine-font')}:0`);

    const asCleric = await select(1, 'class', playerCoreClassId('cleric'));
    expect(asCleric.deity).toBeUndefined();
    expect(asCleric.slots.find((slot) => slot.key === 'deity')?.status).toBe('open');

    await select(2, 'deity', sarenrae);
    const sheet = await sheetAt(web, path);
    expect(sheet.deity).toMatchObject({ name: 'Sarenrae', description: EDICTS, data: { font: ['heal'] } });

    const withFont = await select(3, divineFont, 'heal');
    expect(withFont.slots.find((slot) => slot.key === divineFont)).toMatchObject({
      status: 'filled',
      selectionName: 'Healing',
    });
  });
});
