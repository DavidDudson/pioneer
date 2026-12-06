import type { TargetConfiguration } from '@nx/devkit';

import type { ProjectFacts } from '../project-facts.ts';
import { timingsReport } from './spec-timings.ts';

/** Every Angular project's specs compile with the web app's development build, so they share its providers and polyfills. */
const BUILD_TARGET = 'web:build:development';

const SPEC_CONFIG = 'tsconfig.spec.json';

/** A test setup file a project keeps beside its sources: the Angular test builder loads it before the specs. */
const SETUP_FILE = 'src/test-setup.ts';

/** Specs run in real headless Chromium, not jsdom: layout, focus and ResizeObserver behave as they do for a user. */
const BROWSERS = ['ChromiumHeadless'];

/** Settings the browser specs share (a `uuid` alias), relative to the workspace root. */
const RUNNER_CONFIG = 'tools/vitest/browser.config.ts';

/** `test` for an Angular project with a spec tsconfig: the Angular unit-test builder on Vitest, in a browser. `nx.json` `targetDefaults` give its caching. */
export function inferAngularTest(
  { root, isAngular, exists }: ProjectFacts,
  report: string | undefined = timingsReport(root),
): TargetConfiguration | undefined {
  const hasSpecConfig = isAngular && exists(SPEC_CONFIG);

  if (!hasSpecConfig) {
    return undefined;
  }

  const options = {
    buildTarget: BUILD_TARGET,
    tsConfig: `${root}/${SPEC_CONFIG}`,
    runner: 'vitest',
    browsers: BROWSERS,
    runnerConfig: RUNNER_CONFIG,
  };

  const setup = exists(SETUP_FILE) ? { ...options, setupFiles: [`${root}/${SETUP_FILE}`] } : options;
  // With a timings directory (CI), the console report stays and a JUnit file with each spec's duration is added.

  const reported =
    report === undefined ? setup : { ...setup, reporters: ['default', ['junit', { outputFile: report }]] };

  return {
    executor: '@angular/build:unit-test',
    // A browser spec run peaks near 10 GB, so no other task runs beside it.
    parallelism: false,
    options: reported,
  };
}
