/**
 * Measures spec files against the unit-test rules (docs/testing/spec-audit.md): size against the unit under test,
 * collaborator spies, call-count asserts, copied setup, snapshots, wall clock and random, and tests that assert
 * nothing. Pure functions over text; `spec-audit-run.ts` reads the files and prints the report.
 */

/** What one spec file measures. */
export interface SpecMetrics {
  readonly file: string;
  readonly tests: number;
  readonly lines: number;
  /** Lines of the unit next to the spec (`a.spec.ts` -> `a.ts`), when it exists. */
  readonly sourceLines: number | undefined;
  /** `lines / sourceLines`, one decimal. */
  readonly ratio: number | undefined;
  /** `vi.fn`, `vi.spyOn`, `vi.mock`, `mock(`, `spyOn(` and `jasmine.createSpy`. */
  readonly doubles: number;
  /** `toHaveBeenCalled*` asserts. */
  readonly callAsserts: number;
  /** Occurrences of a setup line that appears three or more times in the file. */
  readonly repeatedLines: number;
  readonly snapshots: number;
  /** `setTimeout`, `sleep(`, `Date.now()`, `new Date()` and `Math.random()`. */
  readonly nondeterminism: number;
  /** Tests whose body has no `expect*` or `assert*` call. */
  readonly zeroAssertionTests: number;
}

// oxlint-disable-next-line security/detect-unsafe-regex -- every repeat is bounded by a character class that excludes its delimiter, and it only reads the repo's own spec files
const TEST_START = /\b(?:(?:it|test)(?:\.[a-z]+)?|(?:it|test)\.each\([^\(\)]*\))\(\s*['"`]/gv;
const DOUBLES = /\bvi\.(?:fn|spyOn|mock)\b|jasmine\.createSpy|\bmock\(|\bspyOn\(/gv;
const CALL_ASSERTS = /toHaveBeen(?:Called|CalledTimes|CalledWith|LastCalledWith|NthCalledWith)\b|toHaveBeenCalled\w*/gv;
const SNAPSHOTS = /toMatch(?:Inline)?Snapshot/gv;
const NONDETERMINISM = /\bsetTimeout\b|\bsleep\(|\bDate\.now\(\)|\bnew Date\(\)|\bMath\.random\(\)/gv;
const ASSERTION = /\b(?:expect|assert)\w*\s*[<\(.]/v;
const NOT_SETUP = /^(?:\/\/|\*|it\(|test\(|describe\(|expect\()/v;
const MIN_SETUP_LENGTH = 25;
const MIN_REPEATS = 3;
const DECIMAL = 10;

function count(text: string, pattern: RegExp): number {
  return [...text.matchAll(pattern)].length;
}

function braceDelta(char: string | undefined): number {
  if (char === '{') {
    return 1;
  }

  return char === '}' ? -1 : 0;
}

/** The body of the test callback that starts at `from`: from its first `{` to the matching `}`. */
function testBody(text: string, from: number): string {
  const arrow = text.indexOf('=>', from);
  const open = text.indexOf('{', arrow === -1 ? from : arrow);

  if (open === -1) {
    return '';
  }

  let depth = 0;

  for (let index = open; index < text.length; index += 1) {
    const char = text[index];

    depth += braceDelta(char);

    if (depth === 0) {
      return text.slice(open, index + 1);
    }
  }

  return text.slice(open);
}

function repeatedSetupLines(lines: ReadonlyArray<string>): number {
  const seen = new Map<string, number>();

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.length > MIN_SETUP_LENGTH && !NOT_SETUP.test(trimmed)) {
      seen.set(trimmed, (seen.get(trimmed) ?? 0) + 1);
    }
  }

  return [...seen.values()].filter((times) => times >= MIN_REPEATS).reduce((sum, times) => sum + times, 0);
}

/** Measures one spec. `sourceLines` is the unit's line count, when there is a unit next to the spec. */
export function measureSpec(file: string, text: string, sourceLines?: number): SpecMetrics {
  const lines = text.split('\n');
  const starts = [...text.matchAll(TEST_START)];

  const zeroAssertionTests = starts.filter(
    (start) => !ASSERTION.test(testBody(text, start.index + start[0].length)),
  ).length;

  const ratio = sourceLines === undefined ? undefined : Math.round((lines.length / sourceLines) * DECIMAL) / DECIMAL;

  return {
    file,
    tests: starts.length,
    lines: lines.length,
    sourceLines,
    ratio,
    doubles: count(text, DOUBLES),
    callAsserts: count(text, CALL_ASSERTS),
    repeatedLines: repeatedSetupLines(lines),
    snapshots: count(text, SNAPSHOTS),
    nondeterminism: count(text, NONDETERMINISM),
    zeroAssertionTests,
  };
}

/** The unit a spec covers: `a.spec.ts`, `a.test.ts` and `a.db.test.ts` all name `a.ts`. */
export function unitOf(file: string): string {
  return file.replace(/(?:\.db)?\.(?:spec|test)\.ts$/v, '.ts');
}

/** The numeric measures a report ranks. */
export type RankedMeasure =
  'ratio' | 'doubles' | 'callAsserts' | 'repeatedLines' | 'snapshots' | 'nondeterminism' | 'zeroAssertionTests';

/** The `limit` specs with the highest value of `measure`, worst first; a spec at zero is not listed. */
export function worst(specs: ReadonlyArray<SpecMetrics>, measure: RankedMeasure, limit = 20): Array<SpecMetrics> {
  return specs
    .filter((spec) => (spec[measure] ?? 0) > 0)
    .toSorted((left, right) => (right[measure] ?? 0) - (left[measure] ?? 0) || left.file.localeCompare(right.file))
    .slice(0, limit);
}

/** One spec file's wall time, from a JUnit report. */
export interface SpecTiming {
  readonly file: string;
  readonly seconds: number;
}

// oxlint-disable-next-line security/detect-unsafe-regex -- one optional group whose repeat is a class that excludes `>`, read only from CI's own JUnit reports
const JUNIT_TAG = /<(?<closing>\/)?(?<tag>testsuite|testcase)(?<attributes>\s[^>]*)?>/gv;
const TIME_ATTRIBUTE = /\stime="(?<value>[\d.]+)"/v;
const FILE_ATTRIBUTE = /\sfile="(?<value>[^"]*)"/v;
const NAME_ATTRIBUTE = /\sname="(?<value>[^"]*)"/v;

/** The `.ts` file a suite's attributes name: its `file`, or else its `name`. */
function suiteFile(attributes: string): string | undefined {
  const file = FILE_ATTRIBUTE.exec(attributes)?.groups?.['value'] ?? NAME_ATTRIBUTE.exec(attributes)?.groups?.['value'];

  return file?.endsWith('.ts') === true ? file : undefined;
}

/** Adds a test case's time to the file whose suite encloses it; a case outside any file's suite is not counted. */
function addCase(totals: Map<string, number>, file: string | undefined, attributes: string): void {
  if (file !== undefined) {
    const seconds = Number(TIME_ATTRIBUTE.exec(attributes)?.groups?.['value'] ?? 0);

    totals.set(file, (totals.get(file) ?? 0) + seconds);
  }
}

/**
 * Seconds per spec file in a JUnit report: each test case's time, added to the nearest enclosing suite that names a
 * `.ts` file. Bun nests a suite per `describe` inside its file's suite, so suites are tracked by depth.
 */
export function parseJunit(xml: string): Array<SpecTiming> {
  const totals = new Map<string, number>();
  const open: Array<string | undefined> = [];

  for (const match of xml.matchAll(JUNIT_TAG)) {
    const { closing, tag, attributes = '' } = match.groups ?? {};
    const selfClosing = attributes.endsWith('/');

    if (tag === 'testsuite' && closing !== undefined) {
      open.pop();
    } else if (tag === 'testsuite' && !selfClosing) {
      open.push(suiteFile(attributes));
    } else if (tag === 'testcase' && closing === undefined) {
      addCase(
        totals,
        open.findLast((each) => each !== undefined),
        attributes,
      );
    }
  }

  return [...totals].map(([file, seconds]) => ({ file, seconds }));
}
