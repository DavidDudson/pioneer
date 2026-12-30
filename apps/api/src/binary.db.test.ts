import { afterAll, beforeAll, describe, expect, test } from 'bun:test';

import { officialPacks } from '@pioneer/rules/catalog/official-packs';
import { testDatabaseUrl } from '@pioneer/shared/server/testing';
import { $ } from 'bun';
import * as z from 'zod';

/**
 * The compiled `pioneer-api` binary, run from a temp folder with its migrations copied beside it, as a container
 * runs it. Uses the disposable TEST_DATABASE_URL (see AGENTS.md).
 */
const adminUrl = testDatabaseUrl();
const SOURCE_MIGRATIONS = new URL('../migrations', import.meta.url).pathname;
const MAIN = new URL('main.ts', import.meta.url).pathname;
const COMPILE_TIMEOUT = 60_000;
const RUN_TIMEOUT = 180_000;

/** Kills a spawned binary that hangs, so a failing test never leaks a server. */
const CHILD_TIMEOUT = 150_000;
const FETCH_TIMEOUT = 5000;
const CONCURRENT_MIGRATIONS = 3;

/** Seconds the first migration sleeps in the concurrency test. */
const MIGRATION_DELAY = 2;
const LISTENING = /listening on :(?<port>\d+)/u;

/** The official packs, as the content seed stores them. */
const OFFICIAL_PACKS = officialPacks.map(({ id }) => String(id)).toSorted();

const JournalEntry = z.object({ tag: z.string() });
const Journal = z.object({ entries: z.array(JournalEntry) });
const CountRow = z.object({ count: z.coerce.number() });
const CountRows = z.array(CountRow);
const ExistsRow = z.object({ exists: z.boolean() });
const ExistsRows = z.array(ExistsRow);
const SlugRows = z.array(z.object({ slug: z.string() }));
const Health = z.object({ status: z.literal('ok') });

type Health = z.infer<typeof Health>;

interface Workspace {
  readonly folder: string;
  readonly binary: string;
  readonly migrations: string;
}

interface Exit {
  readonly code: number;
  readonly output: string;
}

/** A port nothing listens on right now, so parallel suites do not collide. */
async function freePort(): Promise<number> {
  const probe = Bun.serve({ port: 0, fetch: (): Response => new Response() });
  const { port } = probe;
  await probe.stop(true);

  return port ?? 0;
}

/** Rows in Drizzle's migrations journal table; 0 when it does not exist yet. */
async function appliedMigrations(databaseUrl: string): Promise<number> {
  const db = new Bun.SQL(databaseUrl);
  const tables = ExistsRows.parse(await db`select to_regclass('drizzle.__drizzle_migrations') is not null as exists`);
  const hasTable = tables[0]?.exists ?? false;
  const rows = hasTable ? CountRows.parse(await db`select count(*) as count from drizzle.__drizzle_migrations`) : [];
  await db.close();

  return rows[0]?.count ?? 0;
}

/** The slugs of the content packs seeded so far, in order. */
async function seededPacks(databaseUrl: string): Promise<ReadonlyArray<string>> {
  const db = new Bun.SQL(databaseUrl);
  const rows = SlugRows.parse(await db`select slug from content_packs order by slug`);
  await db.close();

  // Sorted here: the database collation orders hyphens differently from code units.
  return rows.map(({ slug }) => slug).toSorted();
}

describe.skipIf(adminUrl === undefined)('compiled api binary (postgres)', () => {
  const admin = new Bun.SQL(adminUrl ?? '');
  const databases: Array<string> = [];
  let workspace: Workspace = { folder: '', binary: '', migrations: '' };
  let migrationCount = 0;

  async function emptyDatabase(): Promise<string> {
    const name = `pioneer_test_${crypto.randomUUID().replaceAll('-', '')}`;
    await admin.unsafe(`create database ${name}`);
    databases.push(name);
    const url = new URL(adminUrl ?? '');
    url.pathname = `/${name}`;

    return url.toString();
  }

  async function environment(
    databaseUrl: string,
    overrides: Readonly<Record<string, string>>,
  ): Promise<Record<string, string>> {
    const port = await freePort();

    return {
      PATH: Bun.env['PATH'] ?? '',
      DATABASE_URL: databaseUrl,
      MIGRATIONS_DIR: workspace.migrations,
      PORT: String(port),
      ...overrides,
    };
  }

  async function run(args: ReadonlyArray<string>, env: Record<string, string>): Promise<Exit> {
    const child = Bun.spawn([workspace.binary, ...args], {
      cwd: workspace.folder,
      env,
      timeout: CHILD_TIMEOUT,
      stdout: 'pipe',
      stderr: 'pipe',
    });

    const [code, stdout, stderr] = await Promise.all([
      child.exited,
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
    ]);

    return { code, output: `${stdout}${stderr}` };
  }

  /** Start the server, wait until it listens, run `check` against its port, then stop it. */
  async function whileServing<Result>(
    env: Record<string, string>,
    check: (port: string) => Promise<Result>,
  ): Promise<Result> {
    const child = Bun.spawn([workspace.binary], {
      cwd: workspace.folder,
      env,
      timeout: CHILD_TIMEOUT,
      stdout: 'pipe',
      stderr: 'inherit',
    });

    try {
      let output = '';
      const decoder = new TextDecoder();

      for await (const chunk of child.stdout) {
        output += decoder.decode(chunk);
        const port = LISTENING.exec(output)?.groups?.['port'];

        if (port !== undefined) {
          return await check(port);
        }
      }

      throw new Error(`pioneer-api exited before listening: ${output}`);
    } finally {
      child.kill();
      await child.exited;
    }
  }

  async function serveHealth(env: Record<string, string>): Promise<Health> {
    return whileServing(env, async (port): Promise<Health> => {
      const response = await fetch(`http://127.0.0.1:${port}/api/health`, {
        signal: AbortSignal.timeout(FETCH_TIMEOUT),
      });

      const body: unknown = await response.json();

      return Health.parse(body);
    });
  }

  beforeAll(async () => {
    const folder = `${Bun.env['TMPDIR'] ?? '/tmp'}/pioneer-api-${crypto.randomUUID()}`;
    await $`mkdir -p ${folder}`;
    workspace = { folder, binary: `${folder}/pioneer-api`, migrations: `${folder}/migrations` };
    await $`cp -R ${SOURCE_MIGRATIONS} ${workspace.migrations}`;
    const journal: unknown = await Bun.file(`${workspace.migrations}/meta/_journal.json`).json();
    migrationCount = Journal.parse(journal).entries.length;
    await $`${process.execPath} build ${MAIN} --compile --outfile ${workspace.binary}`.quiet();
  }, COMPILE_TIMEOUT);

  afterAll(async () => {
    await Promise.all(
      databases.map(async (name): Promise<void> => {
        await admin.unsafe(`drop database if exists ${name} with (force)`);
      }),
    );
    await admin.close();
    await $`rm -rf ${workspace.folder}`;
  });

  test(
    'migrates on start from MIGRATIONS_DIR outside the source tree, then serves',
    async () => {
      const databaseUrl = await emptyDatabase();
      const env = await environment(databaseUrl, {});
      expect(await serveHealth(env)).toStrictEqual({ status: 'ok' });
      expect(await appliedMigrations(databaseUrl)).toBe(migrationCount);
      expect(await seededPacks(databaseUrl)).toStrictEqual(OFFICIAL_PACKS);
    },
    RUN_TIMEOUT,
  );

  test(
    'MIGRATE_ON_START=false serves without migrating, and `migrate` applies them ignoring server settings',
    async () => {
      const databaseUrl = await emptyDatabase();

      const env = await environment(databaseUrl, {
        MIGRATE_ON_START: 'false',
      });

      expect(await serveHealth(env)).toStrictEqual({ status: 'ok' });
      expect(await appliedMigrations(databaseUrl)).toBe(0);
      // A provider id without its secret stops the server, never a migrate job.
      const migrated = await run(['migrate'], { ...env, GITHUB_CLIENT_ID: 'id' });
      expect(migrated.code).toBe(0);
      expect(migrated.output).toStartWith('migrations applied\n');
      expect(await appliedMigrations(databaseUrl)).toBe(migrationCount);
      // The deploy runs only `migrate`, so it seeds content too.
      expect(await seededPacks(databaseUrl)).toStrictEqual(OFFICIAL_PACKS);
    },
    RUN_TIMEOUT,
  );

  test(
    '`migrate` seeds the packs compiled into the binary, and `content-seed` then writes nothing',
    async () => {
      const databaseUrl = await emptyDatabase();
      const env = await environment(databaseUrl, {});
      const first = await run(['migrate'], env);
      expect(first.code).toBe(0);
      expect(first.output).toContain('content pack player-core: seeded (version 1, 0 archived)');
      expect(await seededPacks(databaseUrl)).toStrictEqual(OFFICIAL_PACKS);
      const second = await run(['content-seed'], env);
      expect(second.output).toContain('content pack player-core: unchanged (version 1, 0 archived)');
    },
    RUN_TIMEOUT,
  );

  test(
    'fails without MIGRATIONS_DIR: the default resolves into the binary, which holds no migrations',
    async () => {
      const databaseUrl = await emptyDatabase();
      const { MIGRATIONS_DIR: _unset, ...env } = await environment(databaseUrl, {});
      const result = await run(['migrate'], env);
      expect(result.code).not.toBe(0);
      expect(result.output).toContain('No migrations in MIGRATIONS_DIR=');
      expect(result.output).toContain('meta/_journal.json is missing');
      expect(await appliedMigrations(databaseUrl)).toBe(0);
    },
    RUN_TIMEOUT,
  );

  test(
    'instances migrating at once serialise on the lock and all succeed',
    async () => {
      const databaseUrl = await emptyDatabase();
      /* A slow first migration keeps every run reading an empty journal before any commits, so without the lock
         they all apply the same migrations and collide. */
      const slowMigrations = `${workspace.folder}/slow-migrations`;
      await $`cp -R ${workspace.migrations} ${slowMigrations}`;
      const first = Bun.file(`${slowMigrations}/0000_init.sql`);
      const firstSql = await first.text();
      await Bun.write(first, `select pg_sleep(${MIGRATION_DELAY});--> statement-breakpoint\n${firstSql}`);
      const env = await environment(databaseUrl, { MIGRATIONS_DIR: slowMigrations });
      const runs = Array.from({ length: CONCURRENT_MIGRATIONS }, async (): Promise<Exit> => run(['migrate'], env));
      const results = await Promise.all(runs);
      expect(results.map(({ code }) => code)).toStrictEqual([0, 0, 0]);
      expect(await appliedMigrations(databaseUrl)).toBe(migrationCount);
    },
    RUN_TIMEOUT,
  );

  test.serial(
    '`health` succeeds against a serving instance and fails when nothing listens',
    async () => {
      const databaseUrl = await emptyDatabase();
      const env = await environment(databaseUrl, {});
      const serving = await whileServing(env, async (): Promise<Exit> => run(['health'], env));
      expect(serving).toStrictEqual({ code: 0, output: '' });
      const stopped = await run(['health'], env);
      expect(stopped.code).not.toBe(0);
      expect(stopped.output).toStartWith('health check failed: ');
    },
    RUN_TIMEOUT,
  );

  test(
    '`health` fails when the server answers but is not healthy',
    async () => {
      const unhealthy = Bun.serve({ port: 0, fetch: (): Response => new Response(undefined, { status: 503 }) });

      try {
        const env = await environment('postgres://127.0.0.1:1/unused', { PORT: String(unhealthy.port) });
        expect(await run(['health'], env)).toStrictEqual({ code: 1, output: 'health check failed: HTTP 503\n' });
      } finally {
        await unhealthy.stop(true);
      }
    },
    RUN_TIMEOUT,
  );

  test(
    'rejects an unknown command before touching the database',
    async () => {
      const env = await environment('postgres://127.0.0.1:1/unreachable', {});
      const result = await run(['migrat'], env);
      expect(result.code).not.toBe(0);
      expect(result.output).toContain('Unknown command "migrat"');
    },
    RUN_TIMEOUT,
  );
});
