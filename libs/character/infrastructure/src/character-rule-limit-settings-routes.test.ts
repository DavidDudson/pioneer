import { describe, expect, test } from 'bun:test';

import {
  CharacterRuleLimitService,
  CharacterService,
  InMemoryAttachedCampaignPacks,
  InMemoryCharacterRepository,
  InMemoryCharacterRuleLimitRepository,
  InMemoryVariantLimits,
} from '@pioneer/character/application';
import { AttachedCampaignName, CharacterId, CORE_RULE_LIMITS } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import * as z from 'zod';

import { characterRoutes } from './character-routes';
import { characterRuleLimitRoutes } from './character-rule-limit-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());

const CreatedBody = z.object({ id: z.string() });
const LimitRow = z.object({ value: z.number(), custom: z.boolean() });
const SettingsBody = z.object({ limits: z.array(LimitRow) });

/** Ezren's character: a client, the campaigns it can attach to and the settings path. */
interface SetUp {
  readonly web: RouteClient;
  readonly campaigns: InMemoryAttachedCampaignPacks;
  readonly id: CharacterId;
  readonly path: string;
}

async function setUp(): Promise<SetUp> {
  const clock = fixedClock('2026-10-17T10:00:00Z');
  const content = fixedContent(new ContentPackBuilder().withId('player-core').withAncestry('human').build());
  const repository = new InMemoryCharacterRepository();
  const campaigns = new InMemoryAttachedCampaignPacks();

  const stores = {
    characters: repository,
    limits: new InMemoryCharacterRuleLimitRepository(),
    campaigns,
    variantLimits: new InMemoryVariantLimits(),
  };

  const auth = new FakeAuthenticator();

  const api = new Elysia()
    .use(problemHandler)
    .use(characterRoutes(new CharacterService(repository, content, clock), auth))
    .use(characterRuleLimitRoutes(new CharacterRuleLimitService(stores, clock), auth));

  const web = routeClient(api);

  const created = await web.json('POST', '/characters', {
    as: ezren,
    body: { name: 'Seelah', ancestry: humanAncestryId },
  });

  const id = CharacterId.parse(CreatedBody.parse(created.body).id);

  return { web, campaigns, id, path: `/characters/${id}/rule-limit-settings` };
}

describe('character rule-limit settings routes', () => {
  test('the owner reads, sets and resets a limit', async () => {
    const { web, path } = await setUp();

    const set = await web.json('POST', `${path}/investedMax`, { as: ezren, body: { value: 12 } });
    expect(set.status).toBe(200);
    expect(SettingsBody.parse(set.body).limits[0]?.value).toBe(12);

    const reset = await web.json('DELETE', `${path}/investedMax`, { as: ezren });

    expect(SettingsBody.parse(reset.body).limits[0]).toStrictEqual({
      value: CORE_RULE_LIMITS.investedMax,
      custom: false,
    });
  });

  test('a number past the ceiling is a 422', async () => {
    const { web, path } = await setUp();

    expect(await web.status('POST', `${path}/handsMax`, { as: ezren, body: { value: 11 } })).toBe(422);
  });

  test.each([
    ['GET', '', undefined],
    ['POST', '/itemsMax', { value: 9 }],
  ])('another user gets a 404 on %s settings%s', async (method, suffix, body) => {
    const { web, path } = await setUp();

    expect(await web.status(method, path + suffix, { as: amiri, body })).toBe(404);
  });

  test('a campaign decides, so the owner’s change is a 409', async () => {
    const { web, campaigns, id, path } = await setUp();
    campaigns.attach(id, { name: AttachedCampaignName.parse('Abomination Vaults'), packs: [], variants: [] });

    expect(await web.status('POST', `${path}/itemsMax`, { as: ezren, body: { value: 9 } })).toBe(409);
  });
});
