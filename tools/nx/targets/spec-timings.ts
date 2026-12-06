/** Where a project's JUnit spec report goes, so CI can read per-spec durations. Unset locally: nothing changes. */
export const TIMINGS_ENV = 'SPEC_TIMINGS_DIR';

/**
 * The JUnit report file for the project at `root`, or `undefined` when `SPEC_TIMINGS_DIR` is not set. One file per
 * project: a sharded project's shards run in separate CI jobs, each with its own copy of the directory.
 */
export function timingsReport(
  root: string,
  directory: string | undefined = process.env[TIMINGS_ENV],
): string | undefined {
  return directory === undefined || directory === '' ? undefined : `${directory}/${root.replaceAll('/', '-')}.xml`;
}
