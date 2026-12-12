import { describe, expect, test } from 'bun:test';

import {
  ExportFetchProblem,
  InMemoryCharacterRepository,
  InMemoryCharacterVariantRepository,
  InMemoryPathbuilderExportFetcher,
  PathbuilderExportService,
  PathbuilderImportService,
} from '@pioneer/character/application';
import type { FetchedExport } from '@pioneer/character/application';
import { briarRoseExport } from '@pioneer/interop/pathbuilder/testing';
import { ContentPackBuilder, fixedContent } from '@pioneer/rules/rule-elements/testing';
import { fixedClock, newId, UserId } from '@pioneer/shared/kernel';
import { problemHandler } from '@pioneer/shared/server';
import { FakeAuthenticator, routeClient } from '@pioneer/shared/server/testing';
import type { RouteClient } from '@pioneer/shared/server/testing';
import { Elysia } from 'elysia';
import * as z from 'zod';

import { pathbuilderImportRoutes } from './pathbuilder-import-routes';

const PATH = '/characters/import/pathbuilder/fetch';
const BRIAR_ROSE_URL = 'https://pathbuilder2e.com/json.php?id=1';
const SERVES_BRIAR_ROSE: FetchedExport = { ok: true, json: briarRoseExport };
const amiri = UserId.parse(newId());

const IssueMessage = z.object({ key: z.string() });
const Issue = z.object({ path: z.array(z.string()), message: IssueMessage });
const ProblemBody = z.object({ issues: z.array(Issue) });

interface AppUnderTest {
  readonly web: RouteClient;
  readonly fetcher: InMemoryPathbuilderExportFetcher;
}

/** The routes over a fetcher that serves `fetched` (Briar Rose by default), and that fetcher, to see what it was asked for. */
function app(fetched?: FetchedExport): AppUnderTest {
  const content = fixedContent(new ContentPackBuilder().withId('player-core').withAncestry('human').build());
  const clock = fixedClock('2026-10-07T10:00:00Z');

  const stores = {
    characters: new InMemoryCharacterRepository(),
    content,
    variants: new InMemoryCharacterVariantRepository(),
  };

  const importer = new PathbuilderImportService(stores, clock);
  const fetcher = new InMemoryPathbuilderExportFetcher(fetched ?? SERVES_BRIAR_ROSE);

  const services = { importer, exports: new PathbuilderExportService(fetcher) };
  const api = new Elysia().use(problemHandler).use(pathbuilderImportRoutes(services, new FakeAuthenticator()));

  return { web: routeClient(api), fetcher };
}

describe('Pathbuilder export fetch route', () => {
  test('fetches only the clean export URL for a link with tracking parameters, and returns the export', async () => {
    const { web, fetcher } = app();
    const url = 'https://pathbuilder2e.com/json.php?id=477708&fbclid=IwAR0abc';
    const response = await web.json('POST', PATH, { as: amiri, body: { url } });

    expect(response).toStrictEqual({ status: 200, body: { export: briarRoseExport } });
    expect(fetcher.asked.map(String)).toStrictEqual(['https://pathbuilder2e.com/json.php?id=477708']);
  });

  test.each([
    ['another host', 'https://evil.test/json.php?id=1', 'character.validation.exportUrl.foreignHost'],
    ['a non-numeric id', 'https://pathbuilder2e.com/json.php?id=abc', 'character.validation.exportUrl.badId'],
    ['text that is not a link', 'not a link', 'character.validation.exportUrl.notUrl'],
  ])('%s is a 422 on the url field, and nothing is fetched', async (_name, url, key) => {
    const { web, fetcher } = app();
    const response = await web.json('POST', PATH, { as: amiri, body: { url } });

    expect(response.status).toBe(422);
    expect(ProblemBody.parse(response.body).issues).toStrictEqual([{ path: ['url'], message: { key } }]);
    expect(fetcher.asked).toStrictEqual([]);
  });

  test('a fetch that fails is a 422 naming why', async () => {
    const { web } = app({ ok: false, problem: ExportFetchProblem.TimedOut });
    const response = await web.json('POST', PATH, { as: amiri, body: { url: BRIAR_ROSE_URL } });

    expect(response.status).toBe(422);
    expect(ProblemBody.parse(response.body).issues[0]?.message.key).toBe('character.validation.exportUrl.timedOut');
  });

  test('needs a signed-in user', async () => {
    const { web, fetcher } = app();

    expect(await web.status('POST', PATH, { body: { url: BRIAR_ROSE_URL } })).toBe(401);
    expect(fetcher.asked).toStrictEqual([]);
  });
});
