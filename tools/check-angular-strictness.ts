/**
 * Fails if an Angular project (one with a `@Component` or `@Directive`, or an `angularCompilerOptions` block)
 * lacks strict template checking (`tools/angular-strictness.ts`). Lists every Angular project it checked.
 */
import { Glob } from 'bun';

import { declaresComponent, isAngularProject, strictnessProblems, TSCONFIG } from './angular-strictness.ts';
import type { AngularProject } from './angular-strictness.ts';

const IGNORED = /(?:^|\/)(?:node_modules|dist)\//u;

async function readProject(root: string): Promise<AngularProject> {
  const parsed = TSCONFIG.safeParse(Bun.JSONC.parse(await Bun.file(`${root}/tsconfig.json`).text()));

  if (!parsed.success) {
    throw new Error(`${root}/tsconfig.json: angularCompilerOptions is malformed`, { cause: parsed.error });
  }

  const tsconfig = parsed.data;
  const sources = await Array.fromAsync(new Glob('**/*.ts').scan({ cwd: root, onlyFiles: true }));

  const texts = await Promise.all(
    sources
      .filter((source) => !IGNORED.test(source) && !source.endsWith('.d.ts'))
      .map(async (source) => Bun.file(`${root}/${source}`).text()),
  );

  return { root, tsconfig, hasComponents: texts.some((text) => declaresComponent(text)) };
}

const manifests = await Array.fromAsync(new Glob('{apps,libs}/**/project.json').scan({ onlyFiles: true }));
const roots = manifests.filter((file) => !IGNORED.test(file)).map((file) => file.slice(0, -'/project.json'.length));
const found = await Promise.all(roots.map(async (root) => readProject(root)));
const projects = found.filter((project) => isAngularProject(project));

for (const { root } of projects) {
  console.info(`angular project: ${root}`);
}

const problems = projects.flatMap((project) => strictnessProblems(project));

if (problems.length > 0) {
  throw new Error(`Angular projects without strict template checking:\n- ${problems.join('\n- ')}`);
}
