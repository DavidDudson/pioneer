/**
 * Reports the Nx cache of a CI job: `bun tools/nx-cache-report-run.ts <nx log>`. The job id, whether the exact cache
 * key was restored and the cache sizes come from $JOB_ID, $EXACT, $NX_CACHE_BYTES_BEFORE and $NX_CACHE_BYTES_AFTER.
 * Prints the `nx-cache` line and appends the table to $GITHUB_STEP_SUMMARY.
 */
import { appendFile } from 'node:fs/promises';

import { parseNxLog, toLogLine, toMarkdown } from './nx-cache-report.ts';
import type { CacheReport } from './nx-cache-report.ts';

function bytes(name: string): number {
  const parsed = Number(Bun.env[name]);

  return Number.isFinite(parsed) ? parsed : 0;
}

const [logPath] = Bun.argv.slice(2);
const log = logPath === undefined ? '' : await Bun.file(logPath).text();

const report: CacheReport = {
  job: Bun.env['JOB_ID'] ?? 'unknown',
  counts: parseNxLog(log),
  bytesBefore: bytes('NX_CACHE_BYTES_BEFORE'),
  bytesAfter: bytes('NX_CACHE_BYTES_AFTER'),
  exactKey: Bun.env['EXACT'] === 'true',
};

console.log(toLogLine(report));

const summaryFile = Bun.env['GITHUB_STEP_SUMMARY'];

if (summaryFile !== undefined) {
  await appendFile(summaryFile, toMarkdown(report));
}
