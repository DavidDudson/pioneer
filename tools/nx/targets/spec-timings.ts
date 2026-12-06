/** Where a project's JUnit spec report goes, so CI can read per-spec durations. Unset locally: nothing changes. */
export const TIMINGS_ENV = 'SPEC_TIMINGS_DIR';

/**
 * The JUnit report file for the project at `root`, or `false` when there is no directory (`SPEC_TIMINGS_DIR` unset, or `false` passed: an omitted argument reads the environment, and so would `undefined`). One file per
 * project: a sharded project's shards run in separate CI jobs, each with its own copy of the directory.
 */
export function timingsReport(
  root: string,
  directory: string | false = process.env[TIMINGS_ENV] ?? false,
): string | false {
  return directory === false || directory === '' ? false : `${directory}/${root.replaceAll('/', '-')}.xml`;
}
