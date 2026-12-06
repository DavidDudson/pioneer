import { describe, expect, test } from 'bun:test';

import {
  BUG_REPORT_LIMIT,
  BugReportService,
  BugReportTriageService,
  InMemoryBugReportRepository,
  InMemoryCharacterSnapshotSource,
  InMemoryUserRepository,
} from '@pioneer/identity/application';
import { BugReportId, BugReportStatus, BugReportSubmission, UserId } from '@pioneer/identity/domain';
import type { BugReport } from '@pioneer/identity/domain';
import { fixedClock, newId, Temporal } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';

import { bugReportRoutes } from './bug-report-routes';

const NOW = '2026-10-15T08:00:00Z';

const BODY = {
  route: '/characters/amiri',
  appVersion: '1.2.3',
  locale: 'en',
  userAgent: 'Mozilla/5.0',
  description: 'The AC is wrong',
  steps: 'Open the sheet',
};

interface Fixture {
  readonly web: RouteClient;
  readonly repository: InMemoryBugReportRepository;
}

function fixture(): Fixture {
  const repository = new InMemoryBugReportRepository();
  const reports = new BugReportService(repository, new InMemoryCharacterSnapshotSource(), fixedClock(NOW));
  const triage = new BugReportTriageService(repository, new InMemoryUserRepository());
  const routes = bugReportRoutes(reports, triage, new FakeAuthenticator());

  return { web: routeClient(new Elysia().use(problemHandler).use(routes)), repository };
}

const REPORTS = '/me/bug-reports';

describe('bug report routes', () => {
  test('a signed-in user files a report as themselves', async () => {
    const amiri = UserId.parse(newId());
    const response = await fixture().web.json('POST', REPORTS, { as: amiri, body: BODY });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ ...BODY, reporter: amiri, status: 'open' });
  });

  test('a signed-out request is refused', async () => {
    expect(await fixture().web.status('POST', REPORTS, { body: BODY })).toBe(401);
  });

  test.each([
    ['an empty description', { ...BODY, description: '  ' }],
    ['an unknown locale', { ...BODY, locale: 'xx' }],
    ['a reporter in the body', { ...BODY, reporter: newId() }],
    ['a character id that is not a UUID', { ...BODY, characterId: 'amiri' }],
  ])('%s is a 422', async (_name, body) => {
    const { web } = fixture();
    const as = UserId.parse(newId());

    expect(await web.status('POST', REPORTS, { as, body })).toBe(422);
  });

  test('a report past the hourly limit is a 429', async () => {
    const { web, repository } = fixture();
    const amiri = UserId.parse(newId());
    const submission = BugReportSubmission.parse(BODY);

    const stored: Array<BugReport> = Array.from({ length: BUG_REPORT_LIMIT }, () => ({
      ...submission,
      id: BugReportId.parse(newId()),
      reporter: amiri,
      createdAt: Temporal.Instant.from(NOW),
      status: BugReportStatus.Open,
    }));

    await Promise.all(stored.map(async (seeded) => repository.insert(seeded)));

    expect(await web.status('POST', REPORTS, { as: amiri, body: BODY })).toBe(429);
  });
});
