import { describe, expect, test } from 'bun:test';

import {
  CharacterService,
  CharacterVariantService,
  EffectivePacks,
  InMemoryAttachedCampaignPacks,
  InMemoryCharacterRepository,
  InMemoryCharacterVariantRepository,
} from '@pioneer/character/application';
import { AttachedCampaignName, CharacterName } from '@pioneer/character/domain';
import type { CharacterId } from '@pioneer/character/domain';
import { humanAncestryId } from '@pioneer/character/domain/testing';
import { ContentPack, ContentRegistry } from '@pioneer/rules/rule-elements';
import type { ContentSource } from '@pioneer/rules/rule-elements';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { contentId, ContentLicense, EntrySlug, PackId, VariantRuleId } from '@pioneer/rules/sdk';
import type { ContentPackId } from '@pioneer/rules/sdk';
import type { JsonObject } from '@pioneer/rules/sdk/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { characterVariantRoutes } from './character-variant-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());

const BOOK = { kind: 'book', book: 'gm-core', page: 1 } as const;

const official = ContentPack.define({
  manifest: { id: 'core-rules', title: 'Core Rules', publisher: 'Pioneer', license: ContentLicense.Homebrew },
  ancestries: [],
  creatures: [],
  variantRules: [{ slug: 'variant-rule:without-level', name: 'Proficiency Without Level', sources: [BOOK], rules: [] }],
});

const withoutLevel = VariantRuleId.parse(
  contentId(PackId.parse('core-rules'), EntrySlug.parse('variant-rule:without-level')),
);

const content: ContentSource = {
  registry: async (): Promise<ContentRegistry> => {
    const registry = new ContentRegistry();
    registry.register(official);

    return registry;
  },
};

/** No homebrew packs: the official variant rules are all there is. */
class OfficialOnly extends EffectivePacks {
  readonly #none: ReadonlyArray<ContentPackId> = [];

  public override async of(): Promise<ReadonlyArray<ContentPackId>> {
    return this.#none;
  }
}

interface SetUp {
  readonly web: RouteClient;
  readonly campaigns: InMemoryAttachedCampaignPacks;
  /** Kyra's variant rules path. */
  readonly path: string;
  readonly characterId: CharacterId;
}

async function setUp(): Promise<SetUp> {
  const clock = fixedClock('2026-10-14T10:00:00Z');
  const repository = new InMemoryCharacterRepository();
  const characters = fixedContent(new ContentPackBuilder().withId('player-core').withAncestry('human').build());

  const kyra = await new CharacterService(repository, characters, clock).create(amiri, {
    name: CharacterName.parse('Kyra'),
    ancestry: humanAncestryId,
  });

  const campaigns = new InMemoryAttachedCampaignPacks();

  const service = new CharacterVariantService(
    {
      characters: repository,
      variants: new InMemoryCharacterVariantRepository(),
      content,
      packs: new OfficialOnly(),
      campaigns,
    },
    clock,
  );

  const api = new Elysia().use(problemHandler).use(characterVariantRoutes(service, new FakeAuthenticator()));

  return { web: routeClient(api), campaigns, path: `/characters/${kyra.id}/variant-rules`, characterId: kyra.id };
}

/** Sent as Amiri, who owns Kyra. */
const AS_AMIRI = { as: amiri };

interface VariantRulesJson {
  readonly decidedBy: string;
  readonly campaign?: string;
  readonly manageable: boolean;
  readonly enabled: ReadonlyArray<{ readonly name: string; readonly packTitle: string }>;
  readonly available: ReadonlyArray<{ readonly name: string }>;
}

interface ProblemJson {
  readonly message: { readonly key: string };
}

async function json<TBody>(response: Response): Promise<TBody> {
  // SAFETY: Response.json() is typed any; the caller names the body type its route returns.
  return (await response.json()) as TBody;
}

/** A request Amiri's character refuses. */
interface Refused {
  readonly method: string;
  readonly suffix?: string;
  readonly body?: JsonObject;
}

describe('character variant rule routes', () => {
  test('the owner enables a variant rule, then disables it', async () => {
    const { web, path } = await setUp();
    const listed = await json<VariantRulesJson>(await web.send('GET', path, AS_AMIRI));
    expect(listed.decidedBy).toBe('character');
    expect(listed.manageable).toBe(true);
    expect(listed.available.map(({ name }) => name)).toStrictEqual(['Proficiency Without Level']);

    const enabled = await web.send('POST', path, { ...AS_AMIRI, body: { variantId: withoutLevel } });
    expect(enabled.status).toBe(200);
    const after = await json<VariantRulesJson>(enabled);
    expect(after.enabled.map(({ name, packTitle }) => [name, packTitle])).toStrictEqual([
      ['Proficiency Without Level', 'Core Rules'],
    ]);
    expect(after.available).toStrictEqual([]);

    const disabled = await web.send('DELETE', `${path}/${withoutLevel}`, AS_AMIRI);
    expect(disabled.status).toBe(200);
    const remaining = await json<VariantRulesJson>(disabled);
    expect(remaining.enabled).toStrictEqual([]);
  });

  const refusals: ReadonlyArray<readonly [string, Refused, number]> = [
    ['enabling a variant rule no pack in use defines', { method: 'POST', body: { variantId: newId() } }, 404],
    ['enabling a malformed id', { method: 'POST', body: { variantId: 'nope' } }, 422],
    ['disabling a malformed id', { method: 'DELETE', suffix: '/nope' }, 422],
  ];

  test.each(refusals)('%s is a %d', async (_name, { method, suffix = '', body }, status) => {
    const { web, path } = await setUp();

    expect(await web.status(method, `${path}${suffix}`, { ...AS_AMIRI, body })).toBe(status);
  });

  test('another user gets a 404 and no user a 401', async () => {
    const { web, path } = await setUp();
    const body = { variantId: withoutLevel };
    const read = await web.status('GET', path, { as: ezren });
    const enable = await web.status('POST', path, { as: ezren, body });
    const disable = await web.status('DELETE', `${path}/${withoutLevel}`, { as: ezren });
    const anonymous = await web.status('GET', path);
    expect([read, enable, disable, anonymous]).toStrictEqual([404, 404, 404, 401]);
  });

  test('the campaign decides while the character is in one: a 409 naming it', async () => {
    const { web, campaigns, path, characterId } = await setUp();
    campaigns.attach(characterId, {
      name: AttachedCampaignName.parse('Tuesday Table'),
      packs: [],
      variants: [withoutLevel],
    });
    const listed = await json<VariantRulesJson>(await web.send('GET', path, AS_AMIRI));
    expect(listed.decidedBy).toBe('campaign');
    expect(listed.campaign).toBe('Tuesday Table');
    expect(listed.manageable).toBe(false);
    expect(listed.enabled.map(({ name }) => name)).toStrictEqual(['Proficiency Without Level']);

    const refused = await web.send('POST', path, { ...AS_AMIRI, body: { variantId: withoutLevel } });
    expect(refused.status).toBe(409);
    const problem = await json<ProblemJson>(refused);
    expect(problem.message.key).toBe('character.variantRules.campaignDecides');
    expect(await web.status('DELETE', `${path}/${withoutLevel}`, AS_AMIRI)).toBe(409);
  });
});
