import { describe, expect, test } from 'bun:test';

import type { ProjectFacts } from '../project-facts.ts';
import { inferAngularTest } from './angular-test.ts';
import { inferBunTest } from './bun-test.ts';
import { timingsReport } from './spec-timings.ts';

function projectOf(root: string, isAngular: boolean, files: ReadonlyArray<string>): ProjectFacts {
  return {
    root,
    isAngular,
    exists: (file) => files.includes(file),
    hasFile: (matches) => files.some((file) => matches(file)),
  };
}

describe('timingsReport', () => {
  test('names one file per project under the directory', () => {
    expect(timingsReport('libs/a/ui', 'test-results')).toBe('test-results/libs-a-ui.xml');
  });

  test.each([undefined, ''])('has no file for the directory %p', (directory) => {
    expect(timingsReport('libs/a/ui', directory)).toBeUndefined();
  });
});

describe('test targets with a report', () => {
  test('bun test writes a JUnit file beside the console report', () => {
    const target = inferBunTest(projectOf('libs/a/domain', false, ['a.test.ts']), 'out/a.xml');

    expect(target?.command).toBe('bun test libs/a/domain --reporter=junit --reporter-outfile=out/a.xml');
  });

  test('the Angular builder adds a JUnit reporter and keeps the default one', () => {
    const target = inferAngularTest(projectOf('libs/a/ui', true, ['tsconfig.spec.json']), 'out/a.xml');

    expect(target?.options).toMatchObject({ reporters: ['default', ['junit', { outputFile: 'out/a.xml' }]] });
  });

  test('without a report neither target changes', () => {
    expect(inferBunTest(projectOf('libs/a/domain', false, ['a.test.ts']), undefined)?.command).toBe(
      'bun test libs/a/domain',
    );
    expect(
      inferAngularTest(projectOf('libs/a/ui', true, ['tsconfig.spec.json']), undefined)?.options,
    ).not.toHaveProperty('reporters');
  });
});
