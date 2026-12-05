import { createRequire } from 'node:module';
import path from 'node:path';

import { defineConfig } from 'vitest/config';

const require = createRequire(import.meta.url);
const uuidRoot = path.dirname(require.resolve('uuid/package.json'));
const uuidBrowserBuild = path.join(uuidRoot, 'dist', 'index.js');

/** Wide enough for a desktop layout, so a component that reflows below `md` renders its desktop form in a spec unless the spec narrows it. */
const SPEC_VIEWPORT_WIDTH = 1280;
const SPEC_VIEWPORT_HEIGHT = 800;

/**
 * Settings every Angular project's specs share when they run in Chromium (`tools/nx/targets/angular-test.ts`).
 *
 * `uuid` exports a Node build under the `node` condition, and the test bundle picks it: it imports `node:crypto`, which
 * a browser stubs without `createHash`. Its `dist` build is plain JavaScript for any runtime, so alias to that.
 */
export default defineConfig({
  test: { browser: { viewport: { width: SPEC_VIEWPORT_WIDTH, height: SPEC_VIEWPORT_HEIGHT } } },
  // oxlint-disable-next-line pioneer/no-route-resolvers -- Vite's `resolve` module-resolution option, not an Angular route resolver
  resolve: {
    alias: { uuid: uuidBrowserBuild },
  },
});
