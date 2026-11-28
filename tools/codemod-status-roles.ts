/**
 * Codemod: rename the retired status-role utilities. `<role>-emphasis` was `<role>-solid` and `<role>-on-emphasis`
 * was `<role>-on-solid`, so open branches rebase onto the collapsed tokens with one run:
 *
 *   bun tools/codemod-status-roles.ts            # rewrite libs/frontier and libs/rules/ui
 *   bun tools/codemod-status-roles.ts <dir>...   # rewrite these directories instead
 *
 * Only colour utilities are touched; `duration-emphasis` and `ease-emphasis` are motion tokens and stay.
 */
import { Glob } from 'bun';

const DEFAULT_DIRECTORIES: ReadonlyArray<string> = ['libs/frontier', 'libs/rules/ui'];
const EXTENSIONS = '*.{ts,html,css,md}';

const ON_EMPHASIS =
  /\b(?<prefix>(?:bg|text|border(?:-[xytbse])?|divide|outline|decoration|placeholder|caret|accent|fill|stroke)-(?:accent|danger|success|warning|info)-)on-emphasis\b/gu;

const EMPHASIS =
  /\b(?<prefix>(?:bg|text|border(?:-[xytbse])?|divide|outline|decoration|placeholder|caret|accent|fill|stroke)-(?:accent|danger|success|warning|info)-)emphasis\b/gu;

/** The text with every retired utility renamed. */
export function renameStatusRoles(text: string): string {
  return text.replaceAll(ON_EMPHASIS, '$<prefix>on-solid').replaceAll(EMPHASIS, '$<prefix>solid');
}

async function rewrite(path: string): Promise<void> {
  const file = Bun.file(path);
  const before = await file.text();
  const after = renameStatusRoles(before);

  if (after !== before) {
    await Bun.write(file, after);
    process.stdout.write(`${path}\n`);
  }
}

async function main(directories: ReadonlyArray<string>): Promise<void> {
  const glob = new Glob(`**/${EXTENSIONS}`);

  await Promise.all(
    directories.map(async (directory): Promise<void> => {
      const paths = await Array.fromAsync(glob.scan({ cwd: directory, onlyFiles: true }));

      await Promise.all(paths.map(async (path): Promise<void> => rewrite(`${directory}/${path}`)));
    }),
  );
}

if (import.meta.main) {
  const given = Bun.argv.slice(2);

  await main(given.length > 0 ? given : DEFAULT_DIRECTORIES);
}
