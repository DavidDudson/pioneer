import type { TargetConfiguration } from '@nx/devkit';

import type { ProjectFacts } from '../project-facts.ts';
import { timingsReport } from './spec-timings.ts';

/** `test`: `bun test` for a project with `*.test.ts` files; Angular projects use `*.spec.ts` with their own builder. */
export function inferBunTest(
  { root, hasFile }: ProjectFacts,
  report: string | undefined = timingsReport(root),
): TargetConfiguration | undefined {
  const hasTests = hasFile((file) => file.endsWith('.test.ts'));
  const reporter = report === undefined ? '' : ` --reporter=junit --reporter-outfile=${report}`;

  return hasTests
    ? { cache: true, inputs: ['default', '^production'], command: `bun test ${root}${reporter}` }
    : undefined;
}
