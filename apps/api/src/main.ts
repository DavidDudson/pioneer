import { systemClock } from '@pioneer/shared/kernel';

import { createApp } from './app';
import { seedOfficialContent } from './content';
import { connect, runMigrations } from './database';
import { readEnv, readHealthEnv, readMigrateEnv } from './env';
import { grantMaintainer } from './grant-maintainer';
import { API_PREFIX } from './identity';
import { createServer } from './server';
import { spa } from './spa';

/**
 * `pioneer-api migrate` applies migrations, then seeds the official content packs, and exits; no argument serves. A
 * deploy runs only `migrate`, so a rollback to an image from before the content seed still deploys.
 */
const MIGRATE_COMMAND = 'migrate';

/** `pioneer-api content-seed` only seeds the official content packs, and exits (`bun run content:seed`). */
const CONTENT_SEED_COMMAND = 'content-seed';

/** `pioneer-api health` exits 0 when the server on PORT answers its health check: the container HEALTHCHECK. */
const HEALTH_COMMAND = 'health';

/** `pioneer-api grant-maintainer <user-id>` makes an account a maintainer (it may triage bug reports), and exits. */
const GRANT_MAINTAINER_COMMAND = 'grant-maintainer';

/** Where `grant-maintainer` finds the account id: `bun main.ts grant-maintainer <id>`. */
const USER_ID_ARGUMENT = 3;

const COMMANDS: ReadonlyArray<string> = [
  MIGRATE_COMMAND,
  CONTENT_SEED_COMMAND,
  HEALTH_COMMAND,
  GRANT_MAINTAINER_COMMAND,
];

const HEALTH_TIMEOUT = 5000;

function log(line: string): void {
  console.info(line);
}

const command = Bun.argv.at(2);

if (command !== undefined && !COMMANDS.includes(command)) {
  throw new Error(`Unknown command "${command}"; expected one of ${COMMANDS.join(', ')} or none`);
}

if (command === MIGRATE_COMMAND) {
  const env = readMigrateEnv();
  const db = connect(env.DATABASE_URL);

  try {
    await runMigrations(db, env.MIGRATIONS_DIR);
    console.info('migrations applied');
    await seedOfficialContent(db, systemClock, log);
  } finally {
    await db.$client.close();
  }
} else if (command === CONTENT_SEED_COMMAND) {
  const env = readMigrateEnv();
  const db = connect(env.DATABASE_URL);

  try {
    await seedOfficialContent(db, systemClock, log);
  } finally {
    await db.$client.close();
  }
} else if (command === GRANT_MAINTAINER_COMMAND) {
  const userId = Bun.argv.at(USER_ID_ARGUMENT);

  if (userId === undefined) {
    throw new Error('Usage: pioneer-api grant-maintainer <user-id>');
  }

  const env = readMigrateEnv();
  const db = connect(env.DATABASE_URL);

  try {
    const found = await grantMaintainer(db, userId);
    console.info(found ? ` is now a maintainer` : `No account `);
    process.exitCode = found ? 0 : 1;
  } finally {
    await db.$client.close();
  }
} else if (command === HEALTH_COMMAND) {
  const env = readHealthEnv();

  const status = await fetch(`http://127.0.0.1:${env.PORT}${API_PREFIX}/health`, {
    signal: AbortSignal.timeout(HEALTH_TIMEOUT),
  })
    .then((response): string => (response.ok ? '' : `HTTP ${response.status}`))
    .catch(String);

  // One line, not a stack trace: the container runtime keeps the last few as health check logs.
  if (status !== '') {
    console.error(`health check failed: ${status}`);
    process.exitCode = 1;
  }
} else {
  const env = readEnv();
  const db = connect(env.DATABASE_URL);

  if (env.MIGRATE_ON_START) {
    await runMigrations(db, env.MIGRATIONS_DIR);
    await seedOfficialContent(db, systemClock, log);
  }

  const server = createServer().use(createApp(db, env));

  if (env.WEB_DIST !== undefined) {
    server.use(spa(env.WEB_DIST));
  }

  server.listen(env.PORT);
  console.info(`pioneer api listening on :${env.PORT}`);
}
