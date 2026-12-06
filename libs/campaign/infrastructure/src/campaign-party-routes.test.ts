import { describe, expect, test } from 'bun:test';

import {
  CampaignInviteService,
  CampaignPartyService,
  CampaignService,
  InMemoryCampaignInviteRepository,
  InMemoryCampaignPartyRepository,
  InMemoryCampaignRepository,
  InMemoryCharacterDirectory,
  InMemoryMemberDirectory,
} from '@pioneer/campaign/application';
import { PartyVitals } from '@pioneer/campaign/domain';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import type { Problem } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteJson, RouteRequestInit } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { campaignRoutes } from './campaign-routes';
import {
  itemApprovalService,
  itemTransferService,
  keyItemService,
  packService,
  partyStashService,
  ruleLimitService,
  variantService,
} from './testing/campaign-pack-fixtures';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());
const seelah = UserId.parse(newId());
const stranger = UserId.parse(newId());

const valeros = newId();
const merisiel = newId();
const kyra = newId();

function app(): RouteClient {
  const clock = fixedClock('2026-10-10T10:00:00Z');
  const campaigns = new InMemoryCampaignRepository();
  const directory = new InMemoryMemberDirectory().name(amiri, 'Amiri').name(ezren, 'Ezren').name(seelah, 'Seelah');

  const characters = new InMemoryCharacterDirectory()
    .character({ id: valeros, ownerId: ezren, name: 'Valeros', level: 3 })
    .vitals(
      valeros,
      PartyVitals.parse({
        hp: { current: 5, max: 20, temp: 2 },
        dying: 1,
        conditions: [
          { name: 'dying', value: 1 },
          { name: 'frightened', value: 2 },
        ],
      }),
    )
    .character({ id: merisiel, ownerId: ezren, name: 'Merisiel' })
    .character({ id: kyra, ownerId: seelah, name: 'Kyra' });

  const inviteRepository = new InMemoryCampaignInviteRepository();
  const service = new CampaignService({ campaigns, invites: inviteRepository, directory }, clock);
  const invites = new CampaignInviteService(campaigns, inviteRepository, clock);

  const party = new CampaignPartyService(
    { campaigns, party: new InMemoryCampaignPartyRepository(campaigns), characters, directory },
    clock,
  );

  const api = new Elysia().use(problemHandler).use(
    campaignRoutes(
      {
        campaigns: service,
        invites,
        party,
        packs: packService(campaigns, clock),
        variants: variantService(campaigns, clock),
        ruleLimits: ruleLimitService(campaigns, clock),
        itemApprovals: itemApprovalService(campaigns, clock),
        keyItems: keyItemService(campaigns, clock),
        itemTransfers: itemTransferService(campaigns, clock),
        partyStash: partyStashService(campaigns),
      },
      new FakeAuthenticator(),
    ),
  );

  return routeClient(api);
}

interface CharacterJson {
  readonly characterId: string;
  readonly name: string;
  readonly level: number;
}

interface PartyCharacterJson extends CharacterJson {
  readonly ownerId: string;
  readonly ownerName: string;
  readonly attachedAt: string;
  readonly detachable: boolean;
  readonly archived: boolean;
  readonly vitals: {
    readonly hp?: { readonly current: number; readonly max: number; readonly temp: number };
    readonly dying: number;
    readonly conditions: ReadonlyArray<{ readonly name: string; readonly value?: number }>;
  };
}

interface PartyJson {
  readonly characters: ReadonlyArray<PartyCharacterJson>;
  readonly attachable: ReadonlyArray<CharacterJson>;
}

interface RosterJson {
  readonly members: ReadonlyArray<{ readonly id: string; readonly userId: string }>;
}

function partyOf({ body }: RouteJson): PartyJson {
  // SAFETY: the party routes answer with `PartyJson`, the shape their response schema describes.
  return body as PartyJson;
}

function rosterOf({ body }: RouteJson): RosterJson {
  // SAFETY: the roster route answers with `RosterJson`, the shape its response schema describes.
  return body as RosterJson;
}

function problemOf({ body }: RouteJson): Problem {
  // SAFETY: the API's error handler answers failures with an RFC 9457 `Problem` body.
  return body as Problem;
}

/** A campaign run by Amiri with Ezren and Seelah as players; its id. */
async function campaign(web: RouteClient, name = 'Abomination Vaults'): Promise<string> {
  const created = await web.json('POST', '/campaigns', { as: amiri, body: { name } });
  // SAFETY: the create route answers with the new campaign, whose `id` is read here.
  const { id } = created.body as { readonly id: string };
  const issued = await web.json('POST', `/campaigns/${id}/invites`, { as: amiri });
  // SAFETY: the invite route answers with the issued `token`.
  const { token } = issued.body as { readonly token: string };
  await web.send('POST', '/campaigns/join', { as: ezren, body: { token } });
  await web.send('POST', '/campaigns/join', { as: seelah, body: { token } });

  return id;
}

/** Who attaches which character. */
interface Attaching {
  readonly as: UserId;
  readonly characterId: string;
}

async function attach(web: RouteClient, id: string, { as, characterId }: Attaching): Promise<RouteJson> {
  return web.json('POST', `/campaigns/${id}/characters`, { as, body: { characterId } });
}

/** A campaign where Ezren has Valeros and Seelah has Kyra in the party. */
async function seated(): Promise<Seated> {
  const web = app();
  const id = await campaign(web);
  await attach(web, id, { as: ezren, characterId: valeros });
  await attach(web, id, { as: seelah, characterId: kyra });

  return { web, id };
}

interface Seated {
  readonly web: RouteClient;
  readonly id: string;
}

/** A request the party routes refuse, as a path under the campaign. */
interface Refusal {
  readonly status: number;
  readonly method: string;
  readonly suffix: string;
  readonly init: RouteRequestInit;
}

const REFUSALS: ReadonlyArray<readonly [string, Refusal]> = [
  [
    'attaching another user’s character',
    { status: 404, method: 'POST', suffix: '/characters', init: { as: ezren, body: { characterId: kyra } } },
  ],
  [
    'the GM attaching a player’s character',
    { status: 404, method: 'POST', suffix: '/characters', init: { as: amiri, body: { characterId: valeros } } },
  ],
  [
    'attaching a malformed character id',
    { status: 422, method: 'POST', suffix: '/characters', init: { as: ezren, body: { characterId: 'nope' } } },
  ],
  [
    'detaching a malformed character id',
    { status: 422, method: 'DELETE', suffix: '/characters/nope', init: { as: ezren } },
  ],
  [
    'another player detaching',
    { status: 403, method: 'DELETE', suffix: `/characters/${valeros}`, init: { as: seelah } },
  ],
  ['a stranger detaching', { status: 404, method: 'DELETE', suffix: `/characters/${valeros}`, init: { as: stranger } }],
  ['a stranger reading the party', { status: 404, method: 'GET', suffix: '/party', init: { as: stranger } }],
];

describe('party routes', () => {
  test('a player attaches their character; everyone in the campaign sees it', async () => {
    const web = app();
    const id = await campaign(web);
    const attached = await attach(web, id, { as: ezren, characterId: valeros });
    expect(attached.status).toBe(200);
    expect(partyOf(attached)).toStrictEqual({
      characters: [
        {
          characterId: valeros,
          name: 'Valeros',
          level: 3,
          ownerId: ezren,
          ownerName: 'Ezren',
          attachedAt: '2026-10-10T10:00:00.000Z',
          detachable: true,
          archived: false,
          vitals: {
            hp: { current: 5, max: 20, temp: 2 },
            dying: 1,
            conditions: [
              { name: 'dying', value: 1 },
              { name: 'frightened', value: 2 },
            ],
          },
        },
      ],
      attachable: [{ characterId: merisiel, name: 'Merisiel', level: 1 }],
    });

    const asSeelah = partyOf(await web.json('GET', `/campaigns/${id}/party`, { as: seelah }));
    expect(asSeelah.characters.map((character) => [character.name, character.detachable])).toStrictEqual([
      ['Valeros', false],
    ]);
    expect(asSeelah.attachable.map((character) => character.name)).toStrictEqual(['Kyra']);
  });

  test.each(REFUSALS)('%s is refused', async (_label, { status, method, suffix, init }) => {
    const { web, id } = await seated();

    expect(await web.status(method, `/campaigns/${id}${suffix}`, init)).toBe(status);
  });

  test('a character already in another campaign is a 409 that says why', async () => {
    const web = app();
    const vaults = await campaign(web);
    const kingmaker = await campaign(web, 'Kingmaker');
    await attach(web, kingmaker, { as: ezren, characterId: valeros });
    const response = await attach(web, vaults, { as: ezren, characterId: valeros });
    expect(response.status).toBe(409);
    const problem = problemOf(response);
    expect(problem.type).toBe('conflict');
    expect(problem.message).toStrictEqual({ key: 'campaign.party.inOtherCampaign' });
  });

  test('the owner and the GM detach', async () => {
    const { web, id } = await seated();

    expect(await web.status('DELETE', `/campaigns/${id}/characters/${valeros}`, { as: ezren })).toBe(200);
    const byGm = await web.json('DELETE', `/campaigns/${id}/characters/${kyra}`, { as: amiri });
    expect(byGm.status).toBe(200);
    expect(partyOf(byGm).characters).toStrictEqual([]);
  });

  test('a removed player’s characters leave the party with them', async () => {
    const { web, id } = await seated();
    const roster = rosterOf(await web.json('GET', `/campaigns/${id}/members`, { as: amiri }));
    const ezrenMember = roster.members.find((member) => member.userId === ezren)?.id;
    await web.send('DELETE', `/campaigns/${id}/members/${ezrenMember}`, { as: amiri });

    const party = partyOf(await web.json('GET', `/campaigns/${id}/party`, { as: amiri }));
    expect(party.characters.map((character) => character.name)).toStrictEqual(['Kyra']);
  });
});
