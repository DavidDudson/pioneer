/**
 * Prints the spec audit as Markdown: `bun tools/spec-audit-run.ts [timings-directory]`. The directory holds the JUnit
 * files CI uploads (`SPEC_TIMINGS_DIR`, see tools/nx/targets/spec-timings.ts); without it the report has no times.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { measureSpec, parseJunit, unitOf, worst } from './spec-audit.ts';
import type { RankedMeasure, SpecMetrics, SpecTiming } from './spec-audit.ts';

const SPEC = /\.(?:spec|test)\.ts$/v;
const SKIPPED = new Set(['node_modules', 'dist', '.nx', '.git', 'spec-timings']);
const LIMIT = 20;

function specFiles(directory: string): Array<string> {
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => !SKIPPED.has(entry.name) && !entry.name.startsWith('.'))
    .flatMap((entry) => {
      const child = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        return specFiles(child);
      }

      return SPEC.test(entry.name) && !child.endsWith('tools/spec-audit.test.ts') ? [child] : [];
    });
}

/** The folder of the project a file belongs to: the nearest one up the tree with a `project.json`. */
function projectOf(file: string): string {
  let directory = path.dirname(file);

  while (directory !== '.' && !existsSync(path.join(directory, 'project.json'))) {
    directory = path.dirname(directory);
  }

  return directory;
}

function measureAll(): Array<SpecMetrics> {
  return specFiles('.').map((file) => {
    const unit = unitOf(file);
    const sourceLines = existsSync(unit) ? readFileSync(unit, 'utf8').split('\n').length : undefined;

    return measureSpec(file, readFileSync(file, 'utf8'), sourceLines);
  });
}

function timingsIn(directory: string | undefined): Array<SpecTiming> {
  if (directory === undefined || !existsSync(directory)) {
    return [];
  }

  // `gh run download` puts each artifact in a directory of its own, so reports sit at any depth.
  return readdirSync(directory, { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.xml'))
    .flatMap((name) => parseJunit(readFileSync(path.join(directory, name), 'utf8')));
}

function table(header: ReadonlyArray<string>, rows: ReadonlyArray<ReadonlyArray<string | number>>): string {
  const lines = [`| ${header.join(' | ')} |`, `| ${header.map(() => '---').join(' | ')} |`];

  return [...lines, ...rows.map((row) => `| ${row.join(' | ')} |`)].join('\n');
}

function rank(specs: ReadonlyArray<SpecMetrics>, measure: RankedMeasure, title: string): string {
  const rows = worst(specs, measure, LIMIT).map((spec) => [
    `\`${spec.file}\``,
    spec[measure] ?? 0,
    spec.tests,
    spec.lines,
  ]);

  return `### ${title}\n\n${table(['Spec', 'Value', 'Tests', 'Lines'], rows)}`;
}

const specs = measureAll();
const timings = timingsIn(process.argv[2]);
const sum = (pick: (spec: SpecMetrics) => number): number => specs.reduce((total, spec) => total + pick(spec), 0);

const byProject = new Map<string, { tests: number; lines: number; seconds: number }>();

for (const spec of specs) {
  const key = projectOf(spec.file);

  const seconds = timings
    .filter((timing) => spec.file.endsWith(timing.file) || timing.file.endsWith(spec.file))
    .reduce((total, timing) => total + timing.seconds, 0);

  const row = byProject.get(key) ?? { tests: 0, lines: 0, seconds: 0 };

  byProject.set(key, { tests: row.tests + spec.tests, lines: row.lines + spec.lines, seconds: row.seconds + seconds });
}

const perProjectRows = [...byProject].toSorted(
  ([, left], [, right]) => right.seconds - left.seconds || right.lines - left.lines,
);

const perProject =
  timings.length === 0
    ? table(
        ['Project', 'Tests', 'Spec lines'],
        perProjectRows.map(([project, row]) => [`\`${project}\``, row.tests, row.lines]),
      )
    : table(
        ['Project', 'Tests', 'Spec lines', 'Seconds'],
        perProjectRows.map(([project, row]) => [`\`${project}\``, row.tests, row.lines, row.seconds.toFixed(2)]),
      );

const slowest = timings.toSorted((left, right) => right.seconds - left.seconds).slice(0, LIMIT);

process.stdout.write(
  `${[
    `## Totals\n\n${table(['Specs', 'Tests', 'Spec lines', 'Doubles', 'Call asserts', 'Repeated setup lines', 'Snapshots', 'Wall clock or random', 'Tests with no assertion'], [[specs.length, sum((spec) => spec.tests), sum((spec) => spec.lines), sum((spec) => spec.doubles), sum((spec) => spec.callAsserts), sum((spec) => spec.repeatedLines), sum((spec) => spec.snapshots), sum((spec) => spec.nondeterminism), sum((spec) => spec.zeroAssertionTests)]])}`,
    rank(specs, 'ratio', 'Spec lines per line of the unit'),
    rank(specs, 'doubles', 'Mocks and spies'),
    rank(specs, 'callAsserts', '`toHaveBeenCalled*` asserts'),
    rank(specs, 'repeatedLines', 'Repeated setup lines'),
    rank(specs, 'snapshots', 'Snapshots'),
    rank(specs, 'nondeterminism', 'Wall clock, sleeps and random'),
    rank(specs, 'zeroAssertionTests', 'Tests with no assertion'),
    timings.length === 0
      ? '### Runtime\n\nNo timing reports given.'
      : `### Slowest specs\n\n${table(
          ['Spec', 'Seconds'],
          slowest.map((timing) => [`\`${timing.file}\``, timing.seconds.toFixed(2)]),
        )}`,
    `### Per project\n\n${perProject}`,
  ].join('\n\n')}\n`,
);
