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

// oxlint-disable-next-line security/detect-unsafe-regex -- one optional group over a lowercase class, and it only reads the repo's own spec files
const TEST_CALL = /\b(?:it|test)(?:\.[a-z]+)?\(\s*['"`]|\b(?:it|test)\.each\(/gv;
const EACH_THEN_CALL = /^\(\s*['"`]/v;
const QUOTES = new Set(["'", '"', '`']);

const REGEX_PRECEDERS = new Set([
  '(',
  ',',
  '=',
  ':',
  '[',
  '!',
  '&',
  '|',
  '?',
  '{',
  '}',
  ';',
  '+',
  '-',
  '*',
  '%',
  '<',
  '>',
  '~',
  '^',
]);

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

/** Where the string that opens at `open` ends, honouring backslash escapes. */
function stringEnd(text: string, open: number): number {
  let index = open + 1;

  while (index < text.length && text[index] !== text[open]) {
    index += text[index] === '\\' ? 2 : 1;
  }

  return index;
}

/** Where the regex literal that opens at `open` ends: its closing `/`, past escapes and character classes. */
function regexEnd(text: string, open: number): number {
  let index = open + 1;
  let inClass = false;

  while (index < text.length && (inClass || text[index] !== '/')) {
    if (text[index] === '\\') {
      index += 1;
    } else if (text[index] === '[') {
      inClass = true;
    } else if (text[index] === ']') {
      inClass = false;
    }

    index += 1;
  }

  return index;
}

/** Whether a `/` at `index` starts a regex literal: it follows an operator or an opening delimiter, not a value. */
function startsRegex(text: string, index: number): boolean {
  const before = text.slice(0, index).trimEnd();

  return before === '' || REGEX_PRECEDERS.has(before.at(-1) ?? '');
}

/** The index to carry on from when `index` starts a string, regex literal or comment; `index` itself otherwise. */
function skipLiteral(text: string, index: number): number {
  const char = text[index] ?? '';
  const next = text[index + 1];

  if (QUOTES.has(char)) {
    return stringEnd(text, index);
  }

  if (char === '/' && next === '/') {
    return text.includes('\n', index) ? text.indexOf('\n', index) : text.length;
  }

  if (char === '/' && next === '*') {
    return text.includes('*/', index) ? text.indexOf('*/', index) + 1 : text.length;
  }

  return char === '/' && startsRegex(text, index) ? regexEnd(text, index) : index;
}

/** The index of the `)` that closes the `(` at `open`, skipping strings, regex literals and comments. */
function closingParen(text: string, open: number): number {
  let depth = 0;
  let index = open;

  while (index < text.length) {
    index = skipLiteral(text, index);
    const char = text[index];

    depth += char === '(' ? 1 : 0;
    depth -= char === ')' ? 1 : 0;

    if (depth === 0 && char === ')') {
      return index;
    }

    index += 1;
  }

  return text.length;
}

/** What follows the title of the test call whose `(` is at `open`: its callback, up to the call's closing `)`. */
function callbackOf(text: string, open: number): string {
  const quote = text.slice(open + 1).search(/['"`]/v) + open + 1;

  return text.slice(stringEnd(text, quote) + 1, closingParen(text, open));
}

/**
 * The callback of every test call, after its title: a plain `it('a', () => …)`, or the call a `test.each(table)`
 * returns, however the table is written. A block or an expression body both fall inside it.
 */
function testCalls(text: string): Array<string> {
  return [...text.matchAll(TEST_CALL)].flatMap((match) => {
    const open = text.indexOf('(', match.index);

    if (!match[0].endsWith('.each(')) {
      return [callbackOf(text, open)];
    }

    const afterTable = closingParen(text, open) + 1;
    const invoked = afterTable + (text.slice(afterTable).length - text.slice(afterTable).trimStart().length);

    return EACH_THEN_CALL.test(text.slice(invoked)) ? [callbackOf(text, invoked)] : [];
  });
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
  const calls = testCalls(text);
  const zeroAssertionTests = calls.filter((call) => !ASSERTION.test(call)).length;

  const ratio = sourceLines === undefined ? undefined : Math.round((lines.length / sourceLines) * DECIMAL) / DECIMAL;

  return {
    file,
    tests: calls.length,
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
