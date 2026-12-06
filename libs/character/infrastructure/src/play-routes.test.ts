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
import { fixedContent } from '@pioneer/rules/elements/testing';
import { DegreeOfSuccess, HitPoints } from '@pioneer/rules/sdk';
import { fixedClock, newId, nextVersion, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { actingAs, FakeAuthenticator } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import type { AnyElysia } from 'elysia';

import { playRoutes } from './play-routes';

const amiri = UserId.parse(newId());
const ezren = UserId.parse(newId());

/** The routes over a character Amiri owns. */
interface SetUp {
  /** The play routes alone. */
  readonly api: AnyElysia;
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

  return { api, path: `/characters/${kyra.id}/play` };
}

interface Sent {
  /** The acting user; undefined sends none. */
  readonly as: UserId | undefined;
  readonly body?: unknown;
}

function request(method: string, path: string, { as, body }: Sent): Request {
  const headers = new Headers(as === undefined ? undefined : actingAs(as));
  headers.set('content-type', 'application/json');

  const init: RequestInit = {
    method,
    headers,
  };

  if (body !== undefined) {
    init.body = JSON.stringify(body);
  }

  return new Request(`http://localhost${path}`, init);
}

const DAMAGE = { field: PlayCommandField.Damage, damage: untypedDamage(HitPoints.parse(3)) };

describe('play routes', () => {
  test('full Hit Points, then damage taken at the next revision', async () => {
    const { api, path } = await setUp();
    const read = await api.handle(request('GET', path, { as: amiri }));
    const before = CharacterPlay.parse(await read.json());
    expect(before.play).toStrictEqual(FRESH_PLAY);

    const body = { expectedRevision: before.revision, command: DAMAGE };
    const patched = await api.handle(request('PATCH', path, { as: amiri, body }));
    expect(patched.status).toBe(200);
    const after = CharacterPlay.parse(await patched.json());
    expect(after.revision).toBe(nextVersion(before.revision));
    expect(after.play.hp.damage).toBe(HitPoints.parse(3));
  });

  test('a stale revision is a 409', async () => {
    const { api, path } = await setUp();
    const body = { expectedRevision: 1, command: DAMAGE };
    await api.handle(request('PATCH', path, { as: amiri, body }));
    const stale = await api.handle(request('PATCH', path, { as: amiri, body }));
    expect(stale.status).toBe(409);
  });

  test('an unknown command is refused', async () => {
    const { api, path } = await setUp();
    const body = { expectedRevision: 1, command: { field: 'resurrect' } };
    const response = await api.handle(request('PATCH', path, { as: amiri, body }));
    expect(response.status).toBe(422);
  });

  test('a recovery check with a degree of success is accepted, an unknown degree is refused', async () => {
    const { api, path } = await setUp();
    const command = { field: PlayCommandField.RecoveryCheck, degree: DegreeOfSuccess.Success };
    const accepted = await api.handle(request('PATCH', path, { as: amiri, body: { expectedRevision: 1, command } }));
    expect(accepted.status).toBe(200);
    const bad = { ...command, degree: 'triumph' };

    const refused = await api.handle(
      request('PATCH', path, { as: amiri, body: { expectedRevision: 2, command: bad } }),
    );

    expect(refused.status).toBe(422);
  });

  test('spending a hero point is accepted at the next revision, an unknown resource or a negative amount is refused', async () => {
    const { api, path } = await setUp();
    const command = { field: PlayCommandField.SpendResource, resource: 'hero-points', amount: 1 };
    const accepted = await api.handle(request('PATCH', path, { as: amiri, body: { expectedRevision: 1, command } }));
    expect(accepted.status).toBe(200);
    const saved = CharacterPlay.parse(await accepted.json());
    expect(saved.play.resources['hero-points']).toBe(ResourceCount.parse(1));

    const bad = [
      { ...command, resource: 'mana' },
      { ...command, amount: -1 },
    ];

    const refused = await Promise.all(
      bad.map(async (each) =>
        api.handle(request('PATCH', path, { as: amiri, body: { expectedRevision: 2, command: each } })),
      ),
    );

    expect(refused.map((response) => response.status)).toStrictEqual([422, 422]);
  });

  test('a wand cast for a wand the character does not hold is refused, as is a roll that is not a d20 face', async () => {
    const { api, path } = await setUp();
    const item = newId();
    const absent = { field: PlayCommandField.CastWand, item };

    const refusedCast = await api.handle(
      request('PATCH', path, { as: amiri, body: { expectedRevision: 1, command: absent } }),
    );

    expect(refusedCast.status).toBe(422);
    const bad = { field: PlayCommandField.OverchargeWand, item, roll: 21 };

    const refusedRoll = await api.handle(
      request('PATCH', path, { as: amiri, body: { expectedRevision: 1, command: bad } }),
    );

    expect(refusedRoll.status).toBe(422);
  });

  test('a staff cast for a staff the character does not hold is refused, as is a slot that is no key', async () => {
    const { api, path } = await setUp();
    const item = newId();
    const spell = staffSpellId('fireball');
    const absent = { field: PlayCommandField.CastStaff, item, spell };

    const refusedCast = await api.handle(
      request('PATCH', path, { as: amiri, body: { expectedRevision: 1, command: absent } }),
    );

    expect(refusedCast.status).toBe(422);
    const bad = { ...absent, field: PlayCommandField.UncastStaff, slot: '' };

    const refusedSlot = await api.handle(
      request('PATCH', path, { as: amiri, body: { expectedRevision: 1, command: bad } }),
    );

    expect(refusedSlot.status).toBe(422);
  });

  test("signed out is 401; someone else's character is 404", async () => {
    const { api, path } = await setUp();
    const signedOut = await api.handle(request('GET', path, { as: undefined }));
    expect(signedOut.status).toBe(401);
    const someoneElse = await api.handle(request('GET', path, { as: ezren }));
    expect(someoneElse.status).toBe(404);
    const body = { expectedRevision: 1, command: DAMAGE };
    const edit = await api.handle(request('PATCH', path, { as: ezren, body }));
    expect(edit.status).toBe(404);
  });
});
