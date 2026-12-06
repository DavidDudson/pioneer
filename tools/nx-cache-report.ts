/**
 * What a CI job reports about Nx's local cache: how many of its tasks were restored from the cache and how many ran,
 * and how big the cache was when the job began and ended. It reads the log of the Nx run (static output, so each
 * task is a `> nx run <project>:<target>` line that ends in a marker when the cache answered) and shapes the job
 * summary table plus one stable `nx-cache ...` line, for counting hit rates across runs from the job logs.
 * `nx-cache-report-run.ts` is the CI entry point.
 */

const BYTES_PER_MEGABYTE = 1_048_576;
const CAP_MEGABYTES = 512;

/** The size the CI cache is capped at (`NX_MAX_CACHE_SIZE` in ci.yml), for the summary to compare against. */
export const CACHE_CAP_BYTES = CAP_MEGABYTES * BYTES_PER_MEGABYTE;
const RATE_DIGITS = 2;
const SIZE_DIGITS = 1;

// ESC [ ... m: the colours Nx adds when it believes it is writing to a terminal.
// oxlint-disable-next-line eslint/no-control-regex
const ANSI = /\u001B\[[0-9;]*m/gu;
const TASK_LINE = /^> nx run (?<task>\S+)(?<rest>.*)$/u;
const CACHE_MARKER = /\[(?:local cache|remote cache|existing outputs match the cache, left as is)\]/u;

const SUMMARY_LINE =
  /read the output from the cache instead of running the command for (?<hits>\d+) out of (?<total>\d+) tasks/u;

export interface CacheCounts {
  readonly hits: number;
  readonly misses: number;
  readonly total: number;
}

/** Nx's own totals line, which also covers tasks whose lines were not printed (a failed run stops early). */
function nxSummary(lines: ReadonlyArray<string>): CacheCounts | undefined {
  const groups = lines.map((line) => SUMMARY_LINE.exec(line)?.groups).find((found) => found !== undefined);

  if (groups === undefined) {
    return undefined;
  }

  const hits = Number(groups['hits']);
  const total = Number(groups['total']);

  return { hits, misses: total - hits, total };
}

/** Each task the log names, and whether the cache answered it (on any of its lines). */
function taskHits(lines: ReadonlyArray<string>): Map<string, boolean> {
  const tasks = new Map<string, boolean>();

  for (const line of lines) {
    const groups = TASK_LINE.exec(line.trim())?.groups;

    if (groups !== undefined) {
      const name = groups['task'] ?? '';
      tasks.set(name, (tasks.get(name) ?? false) || CACHE_MARKER.test(groups['rest'] ?? ''));
    }
  }

  return tasks;
}

/** The tasks `log` ran and which of them the cache answered. A log without Nx tasks counts zero. */
export function parseNxLog(log: string): CacheCounts {
  const lines = log.replaceAll(ANSI, '').split('\n');
  const tasks = taskHits(lines);
  const hits = [...tasks.values()].filter(Boolean).length;

  return nxSummary(lines) ?? { hits, misses: tasks.size - hits, total: tasks.size };
}

function megabytes(size: number): string {
  return `${(size / BYTES_PER_MEGABYTE).toFixed(SIZE_DIGITS)} MB`;
}

function rate({ hits, total }: CacheCounts): string {
  return total === 0 ? 'n/a' : (hits / total).toFixed(RATE_DIGITS);
}

export interface CacheReport {
  readonly job: string;
  readonly counts: CacheCounts;
  readonly bytesBefore: number;
  readonly bytesAfter: number;
  /** Whether the exact key was restored, as opposed to a restore-key prefix or nothing. */
  readonly exactKey: boolean;
}

/** One line a later run can pick out of the job logs. */
export function toLogLine({ job, counts, bytesBefore, bytesAfter, exactKey }: CacheReport): string {
  return [
    'nx-cache',
    `job=${job}`,
    `hits=${counts.hits}`,
    `misses=${counts.misses}`,
    `total=${counts.total}`,
    `rate=${rate(counts)}`,
    `size_before=${bytesBefore}`,
    `size_after=${bytesAfter}`,
    `cap=${CACHE_CAP_BYTES}`,
    `exact=${exactKey}`,
  ].join(' ');
}

/** The job summary: a heading and a table. */
export function toMarkdown({ job, counts, bytesBefore, bytesAfter, exactKey }: CacheReport): string {
  if (counts.total === 0) {
    return `### Nx cache: ${job}\n\nNo Nx tasks ran in this job. Cache size ${megabytes(bytesAfter)} of ${megabytes(CACHE_CAP_BYTES)}.\n`;
  }

  return [
    `### Nx cache: ${job}`,
    '',
    '| Tasks | Hits | Misses | Hit rate | Cache before | Cache after | Cap | Exact key restored |',
    '| ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |',
    `| ${counts.total} | ${counts.hits} | ${counts.misses} | ${rate(counts)} | ${megabytes(bytesBefore)} | ${megabytes(bytesAfter)} | ${megabytes(CACHE_CAP_BYTES)} | ${exactKey ? 'yes' : 'no'} |`,
    '',
  ].join('\n');
}
