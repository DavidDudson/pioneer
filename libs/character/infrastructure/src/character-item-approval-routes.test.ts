import { describe, expect, test } from 'bun:test';

import {
  CharacterFlaggedItems,
  CharacterItemApprovalService,
  CharacterService,
  InMemoryAttachedCampaignPacks,
  InMemoryCharacterItemAcknowledgementRepository,
  InMemoryCharacterRepository,
} from '@pioneer/character/application';
import { AttachedCampaignName } from '@pioneer/character/domain';
import type { CharacterId } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { characterItemApprovalRoutes } from './character-item-approval-routes';
import { characterRoutes } from './character-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());
const SOME_ITEM = newId();
const SOME_ACKNOWLEDGEMENT = newId();

interface Fixture {
  readonly web: RouteClient;
  readonly campaigns: InMemoryAttachedCampaignPacks;
}

function fixture(): Fixture {
  const clock = fixedClock('2026-11-06T10:00:00Z');
  const content = fixedContent(new ContentPackBuilder().withId('player-core').withAncestry('human').build());
  const repository = new InMemoryCharacterRepository();
  const campaigns = new InMemoryAttachedCampaignPacks();

  const approvals = new CharacterItemApprovalService(
    {
      characters: repository,
      acknowledgements: new InMemoryCharacterItemAcknowledgementRepository(),
      campaigns,
      flagged: new CharacterFlaggedItems(content),
    },
    clock,
  );

  const auth = new FakeAuthenticator();

  const api = new Elysia()
    .use(problemHandler)
    .use(characterRoutes(new CharacterService(repository, content, clock), auth))
    .use(characterItemApprovalRoutes(approvals, auth));

  return { web: routeClient(api), campaigns };
}

async function createdBy(web: RouteClient, owner: UserId): Promise<CharacterId> {
  const response = await web.send('POST', '/characters', {
    as: owner,
    body: { name: 'Seelah', ancestry: humanAncestryId },
  });

  // SAFETY: Response.json() is typed any.
  // This route's body has the shape its contract gives, and the test reads only the fields named here.
  return ((await response.json()) as { id: CharacterId }).id;
}

const NO_APPROVALS = { acknowledgeable: true, approvals: [] };
const ACK_BODY = { item: SOME_ITEM, rule: 'invested' };

describe('character item-approval routes', () => {
  test('the owner of a character outside a campaign reads its approvals and may acknowledge', async () => {
    const { web } = fixture();
    const id = await createdBy(web, ezren);

    const response = await web.json('GET', `/characters/${id}/item-approvals`, { as: ezren });

    expect(response).toStrictEqual({ status: 200, body: NO_APPROVALS });
  });

  test('acknowledging a line that breaks no rule is a 404', async () => {
    const { web } = fixture();
    const id = await createdBy(web, ezren);

    expect(await web.status('POST', `/characters/${id}/item-acknowledgements`, { as: ezren, body: ACK_BODY })).toBe(
      404,
    );
  });

  test('revoking an acknowledgement that does not exist is no change', async () => {
    const { web } = fixture();
    const id = await createdBy(web, ezren);

    const response = await web.json('DELETE', `/characters/${id}/item-acknowledgements/${SOME_ACKNOWLEDGEMENT}`, {
      as: ezren,
    });

    expect(response).toStrictEqual({ status: 200, body: NO_APPROVALS });
  });

  test('another user gets a 404 to read, acknowledge and revoke', async () => {
    const { web } = fixture();
    const id = await createdBy(web, ezren);
    const base = `/characters/${id}`;
    const as = { as: amiri };
    const read = await web.status('GET', `${base}/item-approvals`, as);
    const acknowledge = await web.status('POST', `${base}/item-acknowledgements`, { ...as, body: ACK_BODY });
    const revoke = await web.status('DELETE', `${base}/item-acknowledgements/${SOME_ACKNOWLEDGEMENT}`, as);

    expect([read, acknowledge, revoke]).toStrictEqual([404, 404, 404]);
  });

  test('a campaign’s GM approves, so the owner’s acknowledgement is a 409 naming the campaign', async () => {
    const { web, campaigns } = fixture();
    const id = await createdBy(web, ezren);
    campaigns.attach(id, { name: AttachedCampaignName.parse('Abomination Vaults'), packs: [], variants: [] });

    const response = await web.send('POST', `/characters/${id}/item-acknowledgements`, {
      as: ezren,
      body: ACK_BODY,
    });

    expect(response.status).toBe(409);
    // SAFETY: Response.json() is typed any.
    // This route's body has the shape its contract gives, and the test reads only the fields named here.
    const problem = (await response.json()) as { message: { key: string; params: object } };
    expect(problem.message).toStrictEqual({
      key: 'character.itemApprovals.campaignApproves',
      params: { campaign: 'Abomination Vaults' },
    });
  });
});
