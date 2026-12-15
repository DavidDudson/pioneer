import { describe, expect, test } from 'bun:test';

import { CharacterService, InMemoryCharacterRepository, PlayService } from '@pioneer/character/application';
import {
  CharacterName,
  CharacterPlay,
  FRESH_PLAY,
  PlayCommandField,
  ResourceCount,
  untypedDamage,
} from '@pioneer/character/domain';
import { hitPointsContent, humanAncestryId, staffSpellId } from '@pioneer/character/domain/testing';
import { fixedContent } from '@pioneer/rules/rule-elements/testing';
import { DegreeOfSuccess, HitPoints } from '@pioneer/rules/sdk';
import type { JsonObject } from '@pioneer/rules/sdk/testing';
import { fixedClock, newId, nextVersion, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient, RouteRequestInit } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { playRoutes } from './play-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());

/** The routes over a character Amiri owns. */
interface SetUp {
  /** A client of the play routes alone. */
  readonly web: RouteClient;
  /** Kyra's play path. */
  readonly path: string;
}

async function setUp(): Promise<SetUp> {
  const clock = fixedClock('2026-10-13T10:00:00Z');
  const content = fixedContent(hitPointsContent());
  const repository = new InMemoryCharacterRepository();

  const kyra = await new CharacterService(repository, content, clock).create(amiri, {
    name: CharacterName.parse('Kyra'),
    ancestry: humanAncestryId,
  });

  const service = new PlayService(repository, content, clock);
  const api = new Elysia().use(problemHandler).use(playRoutes(service, new FakeAuthenticator()));

  return { web: routeClient(api), path: `/characters/${kyra.id}/play` };
}

const DAMAGE = { field: PlayCommandField.Damage, damage: untypedDamage(HitPoints.parse(3)) };

/** A PATCH body for `command` at `expectedRevision`. */
function patch(command: JsonObject, expectedRevision = 1): RouteRequestInit {
  return { as: amiri, body: { expectedRevision, command } };
}

describe('play routes', () => {
  test('full Hit Points, then damage taken at the next revision', async () => {
    const { web, path } = await setUp();
    const read = await web.send('GET', path, { as: amiri });
    const before = CharacterPlay.parse(await read.json());
    expect(before.play).toStrictEqual(FRESH_PLAY);

    const patched = await web.send('PATCH', path, patch(DAMAGE, before.revision));
    expect(patched.status).toBe(200);
    const after = CharacterPlay.parse(await patched.json());
    expect(after.revision).toBe(nextVersion(before.revision));
    expect(after.play.hp.damage).toBe(HitPoints.parse(3));
  });

  test('a stale revision is a 409', async () => {
    const { web, path } = await setUp();
    await web.status('PATCH', path, patch(DAMAGE));

    expect(await web.status('PATCH', path, patch(DAMAGE))).toBe(409);
  });

  test('a recovery check with a degree of success is accepted', async () => {
    const { web, path } = await setUp();
    const command = { field: PlayCommandField.RecoveryCheck, degree: DegreeOfSuccess.Success };

    expect(await web.status('PATCH', path, patch(command))).toBe(200);
  });

  test('spending a hero point is accepted at the next revision', async () => {
    const { web, path } = await setUp();
    const command = { field: PlayCommandField.SpendResource, resource: 'hero-points', amount: 1 };
    const accepted = await web.send('PATCH', path, patch(command));
    expect(accepted.status).toBe(200);
    const saved = CharacterPlay.parse(await accepted.json());
    expect(saved.play.resources['hero-points']).toBe(ResourceCount.parse(1));
  });

  const item = newId();
  const spell = staffSpellId('fireball');

  test.each([
    ['an unknown command', { field: 'resurrect' }],
    ['an unknown degree of success', { field: PlayCommandField.RecoveryCheck, degree: 'triumph' }],
    ['an unknown resource', { field: PlayCommandField.SpendResource, resource: 'mana', amount: 1 }],
    ['a negative amount', { field: PlayCommandField.SpendResource, resource: 'hero-points', amount: -1 }],
    ['a wand the character does not hold', { field: PlayCommandField.CastWand, item }],
    ['a roll that is not a d20 face', { field: PlayCommandField.OverchargeWand, item, roll: 21 }],
    ['a staff the character does not hold', { field: PlayCommandField.CastStaff, item, spell }],
    ['a slot that is no key', { field: PlayCommandField.UncastStaff, item, spell, slot: '' }],
  ])('%s is refused with a 422', async (_name, command) => {
    const { web, path } = await setUp();

    expect(await web.status('PATCH', path, patch(command))).toBe(422);
  });

  test("signed out is 401; someone else's character is 404", async () => {
    const { web, path } = await setUp();

    expect(await web.status('GET', path)).toBe(401);
    expect(await web.status('GET', path, { as: ezren })).toBe(404);
    expect(await web.status('PATCH', path, { ...patch(DAMAGE), as: ezren })).toBe(404);
  });
});
