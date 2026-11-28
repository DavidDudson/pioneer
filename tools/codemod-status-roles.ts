/**
 * Renames the retired `<role>-emphasis` and `<role>-on-emphasis` colour utilities to `solid` and `on-solid`.
 * Pass directories to rewrite, or none for libs/frontier and libs/rules/ui. Motion tokens stay.
 */
import { Glob } from 'bun';

const DEFAULT_DIRECTORIES: ReadonlyArray<string> = ['libs/frontier', 'libs/rules/ui'];
const FILE_GLOB = '*.{ts,html,css,md}';

const RETIRED_UTILITY =
  /\b(?<prefix>(?:bg|text|border(?:-[xytbse])?|divide|outline|decoration|placeholder|caret|accent|fill|stroke)-(?:accent|danger|success|warning|info)-)(?<on>on-)?emphasis\b/gu;

/** The text with every retired utility renamed. */
export function renameStatusRoles(text: string): string {
  return text.replaceAll(RETIRED_UTILITY, '$<prefix>$<on>solid');
}

async function rewriteFile(path: string): Promise<void> {
  const file = Bun.file(path);
  const before = await file.text();
  const after = renameStatusRoles(before);

  if (after !== before) {
    await Bun.write(file, after);
    process.stdout.write(`${path}\n`);
  }
}

async function main(directories: ReadonlyArray<string>): Promise<void> {
  const glob = new Glob(`**/${FILE_GLOB}`);

  await Promise.all(
    directories.map(async (directory): Promise<void> => {
      const paths = await Array.fromAsync(glob.scan({ cwd: directory, onlyFiles: true }));

      await Promise.all(paths.map(async (path): Promise<void> => rewriteFile(`${directory}/${path}`)));
    }),
  );
}

if (import.meta.main) {
  const requestedDirectories = Bun.argv.slice(2);

  await main(requestedDirectories.length > 0 ? requestedDirectories : DEFAULT_DIRECTORIES);
}
