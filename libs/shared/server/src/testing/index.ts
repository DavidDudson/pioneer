/** Test-only helpers. Import from `@pioneer/shared/server/testing` in tests. */
export { actingAs, FakeAuthenticator } from './fake-authenticator';

export {
  jsonRequest,
  routeClient,
  type RouteClient,
  type RouteHandler,
  type RouteJson,
  type RouteRequestInit,
} from './route-request';

export { QueryRecorder, unindexedQueries } from './query-plan-guard';

export {
  createTestDatabase,
  createTestDatabaseBefore,
  type PartlyMigratedDatabase,
  type TestDatabase,
  testDatabaseUrl,
} from './test-database';
