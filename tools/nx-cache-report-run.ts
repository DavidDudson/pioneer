/** Prints a CI job's Nx cache report: `bun tools/nx-cache-report-run.ts <nx log>`. */
import { appendFile } from 'node:fs/promises';

import { parseNxLog, toLogLine, toMarkdown } from './nx-cache-report.ts';
import type { CacheReport } from './nx-cache-report.ts';

function bytes(name: string): number {
  const parsed = Number(Bun.env[name]);

  return Number.isFinite(parsed) ? parsed : 0;
}

async function report(log: string): Promise<void> {
  const cacheReport: CacheReport = {
    job: Bun.env['JOB_ID'] ?? 'unknown',
    counts: parseNxLog(log),
    bytesBefore: bytes('NX_CACHE_BYTES_BEFORE'),
    bytesAfter: bytes('NX_CACHE_BYTES_AFTER'),
    exactKey: Bun.env['EXACT'] === 'true',
  };

  console.log(toLogLine(cacheReport));

  const summaryFile = Bun.env['GITHUB_STEP_SUMMARY'];

  if (summaryFile !== undefined) {
    await appendFile(summaryFile, toMarkdown(cacheReport));
  }
}

const [logPath] = Bun.argv.slice(2);
const logFile = logPath === undefined ? undefined : Bun.file(logPath);
const hasLog = (await logFile?.exists()) ?? false;

if (logFile !== undefined && hasLog) {
  await report(await logFile.text());
} else {
  // A job that stopped before Nx ran has no log; "no Nx tasks" would misreport it.
  console.log(`nx-cache job=${Bun.env['JOB_ID'] ?? 'unknown'} skipped=no-log`);
}
