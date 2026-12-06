import { describe, expect, test } from 'bun:test';

import { parseNxLog, toLogLine, toMarkdown } from './nx-cache-report.ts';

const HIT = '> nx run shared:typecheck  [local cache]';
const MISS = '> nx run rules:typecheck';

describe('parseNxLog', () => {
  test('counts hits and misses from the task lines', () => {
    const log = [
      HIT,
      'output',
      MISS,
      '> nx run api:lint  [existing outputs match the cache, left as is]',
      '> nx run web:lint  [remote cache]',
    ].join('\n');

    expect(parseNxLog(log)).toEqual({ hits: 3, misses: 1, total: 4 });
  });

  test('all misses', () => {
    expect(parseNxLog(MISS)).toEqual({ hits: 0, misses: 1, total: 1 });
  });

  test('strips colours and counts a repeated task once', () => {
    const log = ['\u001B[2m> nx run shared:typecheck\u001B[22m  [local cache]', '> nx run shared:typecheck'].join('\n');

    expect(parseNxLog(log)).toEqual({ hits: 1, misses: 0, total: 1 });
  });

  test("Nx's own totals win when it prints them", () => {
    const log = [MISS, 'Nx read the output from the cache instead of running the command for 3 out of 5 tasks.'].join(
      '\n',
    );

    expect(parseNxLog(log)).toEqual({ hits: 3, misses: 2, total: 5 });
  });

  test('a log with no Nx tasks counts zero', () => {
    expect(parseNxLog('bun test v1\n 12 pass')).toEqual({ hits: 0, misses: 0, total: 0 });
  });
});

describe('report', () => {
  const report = {
    job: 'build',
    counts: { hits: 1, misses: 1, total: 2 },
    bytesBefore: 1024 * 1024,
    bytesAfter: 2 * 1024 * 1024,
    exactKey: false,
  };

  test('log line is one stable line', () => {
    expect(toLogLine(report)).toBe(
      'nx-cache job=build hits=1 misses=1 total=2 rate=0.50 size_before=1048576 size_after=2097152 cap=536870912 exact=false',
    );
  });

  test('exact key and a zero total show in the log line and summary', () => {
    const exact = { ...report, exactKey: true, counts: { hits: 0, misses: 0, total: 0 } };

    expect(toLogLine(exact)).toContain('rate=n/a');
    expect(toLogLine(exact)).toContain('exact=true');
    expect(toMarkdown({ ...report, exactKey: true })).toContain('| yes |');
  });

  test('summary has the counts and sizes', () => {
    expect(toMarkdown(report)).toContain('| 2 | 1 | 1 | 0.50 | 1.0 MB | 2.0 MB | 512.0 MB | no |');
  });

  test('summary says when no Nx task ran', () => {
    expect(toMarkdown({ ...report, counts: { hits: 0, misses: 0, total: 0 } })).toContain('No Nx tasks ran');
  });
});
