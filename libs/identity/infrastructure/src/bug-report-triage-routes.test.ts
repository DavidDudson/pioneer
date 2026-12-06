import { describe, expect, test } from 'bun:test';

import {
  BugReportService,
  BugReportTriageService,
  InMemoryBugReportRepository,
  InMemoryCharacterSnapshotSource,
  InMemoryUserRepository,
} from '@pioneer/identity/application';
import {
  BugReportId,
  BugReportStatus,
  BugReportSubmission,
  OAuthProvider,
  ProviderSubject,
  User,
  UserId,
  UserRole,
} from '@pioneer/identity/domain';
import type { BugReport } from '@pioneer/identity/domain';
import { ProfileBuilder } from '@pioneer/identity/domain/testing';
import { fixedClock, newId, Temporal } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import * as z from 'zod';

import { bugReportRoutes } from './bug-report-routes';

const NOW = Temporal.Instant.from('2026-10-16T08:00:00Z');
const SNAPSHOT = { format: 'pioneer-character', formatVersion: 1, character: { name: 'Amiri' } };

const DETAILS = BugReportSubmission.omit({ shareCharacter: true }).parse({
  route: '/characters/amiri',
  appVersion: '1.2.3',
  locale: 'en',
  userAgent: 'Mozilla/5.0',
  description: 'The AC is wrong',
  steps: 'Open the sheet',
});

interface Fixture {
  readonly web: RouteClient;
  readonly maintainer: UserId;
  readonly member: UserId;
  readonly older: BugReport;
  readonly newer: BugReport;
}

function reportFrom(reporter: UserId, createdAt: Temporal.Instant, snapshot?: BugReport['snapshot']): BugReport {
  return {
    id: BugReportId.parse(newId()),
    reporter,
    createdAt,
    ...DETAILS,
    snapshot,
    status: BugReportStatus.Open,
  };
}

async function account(users: InMemoryUserRepository, role: UserRole): Promise<UserId> {
  const id = UserId.parse(newId());
  const member = User.fromProfile(id, new ProfileBuilder().build(), NOW);
  const user = User.codec.decode({ ...User.codec.encode(member), role });
  await users.insertWithAccount(user, OAuthProvider.GitHub, ProviderSubject.parse(newId()));

  return id;
}

async function fixture(): Promise<Fixture> {
  const users = new InMemoryUserRepository();
  const repository = new InMemoryBugReportRepository();
  const maintainer = await account(users, UserRole.Maintainer);
  const member = await account(users, UserRole.Member);
  const older = reportFrom(member, NOW.subtract({ hours: 3 }));
  const newer = reportFrom(member, NOW.subtract({ hours: 1 }), SNAPSHOT);
  await repository.insert(older);
  await repository.insert(newer);
  const reports = new BugReportService(repository, new InMemoryCharacterSnapshotSource(), fixedClock(NOW.toString()));
  const triage = new BugReportTriageService(repository, users);
  const api = new Elysia().use(problemHandler).use(bugReportRoutes(reports, triage, new FakeAuthenticator()));
  const web = routeClient(api);

  return { web, maintainer, member, older, newer };
}

const TriageItem = z.object({ id: z.string(), hasSnapshot: z.boolean() });

describe('bug report triage routes', () => {
  test('a maintainer lists the reports newest first, saying which carry a snapshot', async () => {
    const { web, maintainer, newer, older } = await fixture();
    const response = await web.json('GET', '/bug-reports', { as: maintainer });
    expect(response.status).toBe(200);
    const items = z.array(TriageItem).parse(response.body);

    expect(items.map(({ id }) => id)).toStrictEqual([newer.id, older.id]);
    expect(items.map(({ hasSnapshot }) => hasSnapshot)).toStrictEqual([true, false]);
  });

  test('a maintainer reads one report in full, with its snapshot', async () => {
    const { web, maintainer, newer } = await fixture();
    const response = await web.json('GET', `/bug-reports/${newer.id}`, { as: maintainer });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: newer.id, steps: 'Open the sheet', snapshot: SNAPSHOT });
  });

  test('a maintainer sets where a report stands, and it stays', async () => {
    const { web, maintainer, older } = await fixture();
    const path = `/bug-reports/${older.id}`;
    const changed = await web.json('PATCH', path, { as: maintainer, body: { status: BugReportStatus.Confirmed } });
    expect(changed.status).toBe(200);
    expect(changed.body).toMatchObject({ status: 'confirmed' });

    const read = await web.json('GET', path, { as: maintainer });

    expect(read.body).toMatchObject({ status: 'confirmed' });
  });

  test.each([
    ['GET', '/bug-reports', undefined],
    ['GET', '/bug-reports/:newer', undefined],
    ['PATCH', '/bug-reports/:newer', { status: 'fixed' }],
  ])('a member on %s %s gets a 404, as if there were no such page', async (method, route, body) => {
    const { web, member, newer } = await fixture();

    expect(await web.status(method, route.replace(':newer', newer.id), { as: member, body })).toBe(404);
  });

  test('a member cannot change a status even on their own report', async () => {
    const { web, maintainer, member, newer } = await fixture();
    const path = `/bug-reports/${newer.id}`;
    await web.status('PATCH', path, { as: member, body: { status: 'declined' } });

    const read = await web.json('GET', path, { as: maintainer });

    expect(read.body).toMatchObject({ status: 'open' });
  });

  test('a signed-out request is a 401', async () => {
    const { web } = await fixture();

    expect(await web.status('GET', '/bug-reports')).toBe(401);
  });

  test('a report that does not exist is a 404', async () => {
    const { web, maintainer } = await fixture();

    expect(await web.status('GET', `/bug-reports/${newId()}`, { as: maintainer })).toBe(404);
  });

  test('a status that is not one of the four is a 422', async () => {
    const { web, maintainer, newer } = await fixture();

    expect(await web.status('PATCH', `/bug-reports/${newer.id}`, { as: maintainer, body: { status: 'closed' } })).toBe(
      422,
    );
  });
});
