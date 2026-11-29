/**
 * Fails when a frontier or web stylesheet breaks the theme contract: a colour literal outside a theme or a
 * generated token file, or a theme file that holds more than parameters. See tools/theme-contract.ts.
 */
import { contractProblems } from './theme-contract.ts';
import type { ContractProblem } from './theme-contract.ts';

const PATTERNS: ReadonlyArray<string> = ['libs/**/*.css', 'apps/**/*.css'];
const IGNORED = /(?:^|\/)node_modules\//u;

async function problemsIn(file: string): Promise<ReadonlyArray<ContractProblem>> {
  const css = await Bun.file(file).text();

  return contractProblems(file, css);
}

async function stylesheets(pattern: string): Promise<ReadonlyArray<string>> {
  const found = await Array.fromAsync(new Bun.Glob(pattern).scan('.'));

  return found.filter((file) => !IGNORED.test(file));
}

const groups = await Promise.all(PATTERNS.map(async (pattern) => stylesheets(pattern)));
const perFile = await Promise.all(groups.flat().map(async (file) => problemsIn(file)));
const problems = perFile.flat();

if (problems.length > 0) {
  throw new Error(
    `Theme contract broken:\n- ${problems.map(({ file, message }) => `${file}: ${message}`).join('\n- ')}`,
  );
}
