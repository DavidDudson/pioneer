import { describe, expect, test } from 'bun:test';

import {
  CharacterAllyService,
  CharacterService,
  InMemoryAttachedCampaignPacks,
  InMemoryCharacterRepository,
} from '@pioneer/character/application';
import { AttachedCampaignName, CampaignAlly, CharacterName } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { characterAllyRoutes } from './character-ally-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());
const seoni = CampaignAlly.parse({ characterId: newId(), name: 'Seoni' });

interface SetUp {
  readonly web: RouteClient;
  readonly path: string;
}

async function setUp(): Promise<SetUp> {
  const clock = fixedClock('2026-10-15T10:00:00Z');
  const content = fixedContent(new ContentPackBuilder().withId('player-core').withAncestry('human').build());
  const repository = new InMemoryCharacterRepository();

  const kyra = await new CharacterService(repository, content, clock).create(amiri, {
    name: CharacterName.parse('Kyra'),
    ancestry: humanAncestryId,
  });

  const campaigns = new InMemoryAttachedCampaignPacks().attach(
    kyra.id,
    { name: AttachedCampaignName.parse('Abomination Vaults'), packs: [], variants: [] },
    [seoni],
  );

  const service = new CharacterAllyService({ characters: repository, campaigns });
  const api = new Elysia().use(problemHandler).use(characterAllyRoutes(service, new FakeAuthenticator()));

  return { web: routeClient(api), path: `/characters/${kyra.id}/allies` };
}

describe('character ally routes', () => {
  test('the owner reads the rest of the party', async () => {
    const { web, path } = await setUp();

    expect(await web.json('GET', path, { as: amiri })).toStrictEqual({
      status: 200,
      body: { campaign: 'Abomination Vaults', allies: [seoni] },
    });
  });

  test.each([
    ['another user', ezren, 404],
    ['nobody signed in', undefined, 401],
  ])('%s gets a %i', async (_who, as, status) => {
    const { web, path } = await setUp();

    expect(await web.status('GET', path, { as })).toBe(status);
  });
});
