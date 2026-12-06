import { describe, expect, test } from 'bun:test';

import { measureSpec, parseJunit, unitOf, worst } from './spec-audit.ts';

describe('measureSpec', () => {
  test('counts tests and the lines of the spec against its unit', () => {
    const spec = "test('a', () => { expect(1).toBe(1); });\ntest('b', () => { expect(2).toBe(2); });\n";

    expect(measureSpec('a.spec.ts', spec, 2)).toMatchObject({ tests: 2, lines: 3, ratio: 1.5 });
  });

  test('flags a test that asserts nothing, and not one that calls an expect helper', () => {
    const spec = "it('a', () => { run(); });\nit('b', () => { expectSaved(run()); });\n";

    expect(measureSpec('a.spec.ts', spec).zeroAssertionTests).toBe(1);
  });

  test('counts a generic expect as an assertion', () => {
    expect(
      measureSpec('a.spec.ts', "it('a', () => { expect<object>(run()).toStrictEqual({}); });").zeroAssertionTests,
    ).toBe(0);
  });

  test('counts doubles, call asserts and snapshots', () => {
    const spec = [
      "it('a', () => {",
      '  const save = vi.fn();',
      '  expect(save).toHaveBeenCalledTimes(1);',
      '  expect(save).toHaveBeenCalledWith(1);',
      '  expect(save).toMatchSnapshot();',
      '});',
    ].join('\n');

    expect(measureSpec('a.spec.ts', spec)).toMatchObject({ doubles: 1, callAsserts: 2, snapshots: 1 });
  });

  test('counts wall clock and random', () => {
    const spec = "it('a', () => { expect(Date.now() + Math.random()).toBeGreaterThan(0); });";

    expect(measureSpec('a.spec.ts', spec).nondeterminism).toBe(2);
  });

  test('counts a setup line that appears three times, not twice', () => {
    const line = '  const character = buildCharacter({ level: 3 });';

    expect(measureSpec('a.spec.ts', [line, line, line].join('\n')).repeatedLines).toBe(3);
    expect(measureSpec('a.spec.ts', [line, line].join('\n')).repeatedLines).toBe(0);
  });

  test('reads an expression body, a parenthesised table and a title with parentheses', () => {
    const spec = [
      "it('a', () => expect(1).toBe(1));",
      "it('b (nested)', () => run());",
      "it.each(Object.values(ROWS))('c %s', (row) => expect(row).toBe(1));",
    ].join('\n');

    expect(measureSpec('a.spec.ts', spec)).toMatchObject({ tests: 3, zeroAssertionTests: 1 });
  });

  test('reads a table call on the next line, a regex literal with a parenthesis, and a title that names expect', () => {
    const spec = [
      "test.each(ROWS)\n('a', () => expect(1).toBe(1));",
      String.raw`it('b', () => { expect(text).toMatch(/a\)b/u); expect(1).toBe(1); });`,
      "it('does not call expect(value)', () => { run(); });",
    ].join('\n');

    expect(measureSpec('a.spec.ts', spec)).toMatchObject({ tests: 3, zeroAssertionTests: 1 });
  });

  test('reads a table-driven test body, not its destructured parameter', () => {
    const spec = "test.each(ROWS)('a %s', async (_label, { status }) => { expect(await run(status)).toBe(1); });";

    expect(measureSpec('a.spec.ts', spec).zeroAssertionTests).toBe(0);
  });

  test('counts a table-driven test once', () => {
    const spec = "test.each([1, 2])('a %p', (n) => { expect(n).toBeGreaterThan(0); });";

    expect(measureSpec('a.spec.ts', spec).tests).toBe(1);
  });
});

describe('unitOf', () => {
  test.each([
    ['libs/a/src/b.spec.ts', 'libs/a/src/b.ts'],
    ['libs/a/src/b.test.ts', 'libs/a/src/b.ts'],
    ['apps/api/src/b.db.test.ts', 'apps/api/src/b.ts'],
  ])('%s covers %s', (spec, unit) => {
    expect(unitOf(spec)).toBe(unit);
  });
});

describe('worst', () => {
  test('lists the highest first and leaves out specs at zero', () => {
    const specs = [
      measureSpec('none.spec.ts', ''),
      measureSpec('low.spec.ts', 'vi.fn();'),
      measureSpec('high.spec.ts', 'vi.fn(); vi.fn();'),
    ];

    expect(worst(specs, 'doubles').map(({ file }) => file)).toEqual(['high.spec.ts', 'low.spec.ts']);
  });
});

describe('parseJunit nesting', () => {
  test('sums the cases of every describe under the file suite, and skips suites outside a file', () => {
    const xml = [
      '<testsuites>',
      '<testsuite name="a.test.ts" file="a.test.ts">',
      '<testsuite name="one"><testcase name="x" time="0.5"/><testcase name="y" time="0.25"></testcase></testsuite>',
      '<testsuite name="two"><testcase name="z" time="1"/></testsuite>',
      '</testsuite>',
      '<testsuite name="loose"><testcase name="w" time="9"/></testsuite>',
      '</testsuites>',
    ].join('');

    expect(parseJunit(xml)).toStrictEqual([{ file: 'a.test.ts', seconds: 1.75 }]);
  });
});

describe('parseJunit', () => {
  test("sums a suite's test cases under its file", () => {
    const xml = [
      '<testsuites>',
      '<testsuite name="a" file="libs/a/a.spec.ts" tests="2">',
      '<testcase name="x" time="0.25"/>',
      '<testcase name="y" time="0.5"/>',
      '</testsuite>',
      '</testsuites>',
    ].join('\n');

    expect(parseJunit(xml)).toEqual([{ file: 'libs/a/a.spec.ts', seconds: 0.75 }]);
  });
});
