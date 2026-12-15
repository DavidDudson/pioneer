/**
 * Rules-to-UI audit. Two gap classes, each ranked by how much committed content it touches:
 *
 * 1. Content gap: a rule is in the Foundry source but never reaches a pack, or reaches it in a form the engine does
 *    not read: the import backlogs (content/import/<pack>.json), selectors no statistic defines, roll options nothing
 *    sets.
 * 2. Presentation gap: the engine computes something nothing outside it reads, or no engine module evaluates a rule
 *    element the packs use, or the entry preview can only say "not summarised".
 *
 * The checks are text matches over the sources, so read every row as a lead to confirm in the code.
 *
 * Usage: bun tools/audit-rules-ui/main.ts [--top N]
 * Reports only; never fails.
 */
import { backlogTally } from './backlog.ts';
import { engineLiterals, tallyInertSelectors, tallyUnsetOptions } from './content-gaps.ts';
import { loadNamespaces, loadPacks, loadSources, readText } from './load.ts';
import { keyRows, ruleKeys, unreadFields } from './presentation.ts';
import { renderReport } from './report.ts';
import { Tally } from './tally.ts';

const TOP_DEFAULT = 15;

function topOf(args: ReadonlyArray<string>): number {
  const index = args.indexOf('--top');
  const value = index === -1 ? Number.NaN : Number(args[index + 1]);

  return Number.isInteger(value) && value > 0 ? value : TOP_DEFAULT;
}

const [packs, sources, namespaces, backlog, registry] = await Promise.all([
  loadPacks(),
  loadSources(),
  loadNamespaces(),
  backlogTally(),
  readText('libs/rules/core/src/rule-key.ts'),
]);

const keys = ruleKeys(registry);
const literals = engineLiterals(sources);
const content = new Tally();

tallyInertSelectors(content, packs.entries, literals);

tallyUnsetOptions(content, packs.entries, { namespaces, literals });

const summary = `${packs.entries.length} committed entries (${packs.skipped} pack files skipped), ${keys.length} rule element keys, ${sources.size} source files scanned.`;

const top = topOf(Bun.argv.slice(2));

console.log(
  renderReport({
    summary,
    backlog,
    content,
    keys: keyRows(packs.entries, keys, sources),
    fields: unreadFields(sources),
    top,
  }),
);
