/**
 * Writes `--apply-enrichers` (`apply-enrichers.ts`): the import's description runs that carry more enrichers go into the
 * committed entry files, in their own text, and the enricher gaps of the backlog are swapped for the import's. Everything
 * else in the pack stays as committed.
 */
import path from 'node:path';

import type { PackOutput } from '@pioneer/interop/foundry';
import { Glob } from 'bun';

import {
  addEnrichersReports,
  enricherGapCount,
  NO_ENRICHERS_REPORT,
  replaceEnrichersInText,
  withEnricherGaps,
} from './apply-enrichers.ts';
import type { EnrichersReport } from './apply-enrichers.ts';
import { backlogWrite, PACKS_DIRECTORY } from './pack-writes.ts';
import type { PackTargets } from './pack-writes.ts';
import { committedBacklog, writeAll } from './write-output.ts';

const ROOT = path.resolve(import.meta.dir, '../..');
const MANIFEST = 'pack.json';

/** The files `applyEnrichers` wrote, what it did to the descriptions, and how many enricher gaps left the backlog. */
export interface EnrichersOutput {
  readonly written: ReadonlyArray<string>;
  readonly report: EnrichersReport;
  readonly cleared: number;
}

/** A committed entry file, its text once the runs are in, and what that did. */
interface FileMerge {
  readonly path: string;
  readonly text: string;
  readonly report: EnrichersReport;
}

/** The entry files of the target pack (root-relative), the manifest left out. */
async function entryFiles({ pack }: PackTargets): Promise<ReadonlyArray<string>> {
  const directory = path.posix.join(PACKS_DIRECTORY, pack);
  const found = await Array.fromAsync(new Glob('*.json').scan({ cwd: path.join(ROOT, directory), onlyFiles: true }));

  return found.filter((file) => file !== MANIFEST).map((file) => path.posix.join(directory, file));
}

async function merged(file: string, fresh: ReadonlyMap<string, unknown>): Promise<FileMerge> {
  const merge = replaceEnrichersInText(await Bun.file(path.join(ROOT, file)).text(), fresh);

  return { path: file, text: merge.text, report: merge.report };
}

function totalReport(merges: ReadonlyArray<FileMerge>): EnrichersReport {
  let report = NO_ENRICHERS_REPORT;

  for (const each of merges) {
    report = addEnrichersReports(report, each.report);
  }

  return report;
}

/**
 * Puts the import's description runs that carry more enrichers into the committed descriptions, and swaps the pack's
 * `enricher` backlog gaps for the import's.
 */
export async function applyEnrichers(output: PackOutput, targets: PackTargets): Promise<EnrichersOutput> {
  const fresh = new Map(output.entries.map((entry) => [entry.id, entry.description]));
  const files = await entryFiles(targets);
  const merges = await Promise.all(files.map(async (file) => merged(file, fresh)));
  const changed = merges.filter(({ report }) => report.changed.length > 0);
  const committed = await committedBacklog(targets);
  const gaps = withEnricherGaps(committed.backlog, output.backlog);
  const backlogChanged = JSON.stringify(gaps) !== JSON.stringify(committed.backlog);
  const writes = backlogChanged ? [backlogWrite(targets.pack, committed, gaps)] : [];
  const written = await writeAll(changed, writes);

  return {
    written,
    report: totalReport(merges),
    cleared: enricherGapCount(committed.backlog) - enricherGapCount(gaps),
  };
}
