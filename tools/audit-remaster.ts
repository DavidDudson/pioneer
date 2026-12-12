/**
 * Audits the remaster books (Epic 9.7): lists the AoN listing rows the packs have no entry of the same name for and
 * says why for each (`classifyRemasterCandidate`). Prints a count per book and class; pass a class name to list its
 * rows (`bun tools/audit-remaster.ts review`), and `--book <id>` to narrow to one book. Reads only; writes nothing.
 */
import path from 'node:path';

import { classifyRemasterCandidate } from '@pioneer/rules/catalog';
import type { RemasterClass } from '@pioneer/rules/catalog';
import { ContentEntryFile } from '@pioneer/rules/rule-elements';
import { AonListingFile, AonPagesFile } from '@pioneer/rules/sdk';
import { foldName } from '@pioneer/shared/utils';
import { Glob } from 'bun';
import * as z from 'zod';

const ROOT = path.join(import.meta.dir, '..');
const PACKS = path.join(ROOT, 'content', 'packs');
const LISTINGS = path.join(ROOT, 'content', 'aon');

const BOOKS: ReadonlyArray<string> = [
  'player-core',
  'gm-core',
  'player-core-2',
  'guns-and-gears',
  'war-of-immortals',
  'battlecry',
  'treasure-vault',
  'impossible-magic',
  'rage-of-elements',
  'high-seas',
  'rival-academies',
];

const CLASSES: ReadonlyArray<RemasterClass> = [
  'activation',
  'embedded',
  'variant',
  'missing-kind',
  'modelled',
  'out-of-scope',
  'non-entry',
  'tracked',
  'typo',
  'review',
];

const JsonArray = z.array(z.unknown()).readonly();

/** The pack names AoN's matcher reads: the name, without its parenthetical, and without its comma suffix. */
function variants(name: string): ReadonlyArray<string> {
  const withoutParenthetical = name.replace(/\s*\([^)]*\)\s*$/u, '');

  return [name, withoutParenthetical, withoutParenthetical.replace(/,.*$/u, '')];
}

/** The `text` of a rich-text node in an entry file's JSON, quoted: the prose, not the keys or ids. */
const TEXT_NODE = /"text":\s*(?<quoted>"(?:[^"\\]|\\.)*")/gu;

/** The prose of an entry file: the `text` of its rich-text nodes. */
function proseOf(json: string): ReadonlyArray<string> {
  return [...json.matchAll(TEXT_NODE)].map(({ groups }) => z.string().parse(JSON.parse(groups?.['quoted'] ?? '""')));
}

/** What the packs hold: the folded names of their entries, and their folded text for the actions an entry carries. */
interface PackIndex {
  readonly names: ReadonlySet<string>;
  readonly text: string;
}

async function readPacks(): Promise<PackIndex> {
  const paths = await Array.fromAsync(new Glob('*/*.json').scan({ cwd: PACKS, absolute: true }));
  const entryPaths = paths.filter((file) => path.basename(file) !== 'pack.json');
  const texts = await Promise.all(entryPaths.map(async (file) => Bun.file(file).text()));
  const files = texts.map((text) => ContentEntryFile.parse(JsonArray.parse(JSON.parse(text))));
  const entries = files.flat();

  return {
    names: new Set(entries.flatMap(({ name }) => variants(name).map((variant) => foldName(variant)))),
    text: ` ${foldName(texts.flatMap((text) => proseOf(text)).join(' '))} `,
  };
}

/** An AoN listing row, as the audit reads it. */
interface Row {
  readonly type: string;
  readonly name: string;
}

async function readRows(book: string): Promise<ReadonlyArray<Row>> {
  const listing = AonListingFile.parse(await Bun.file(path.join(LISTINGS, `${book}.json`)).json());
  const pagesFile = Bun.file(path.join(LISTINGS, 'pages', `${book}.json`));
  const pagesExist = await pagesFile.exists();
  const { entries } = pagesExist ? AonPagesFile.parse(await pagesFile.json()) : { entries: [] };

  return [...listing.entries, ...entries];
}

const args = Bun.argv.slice(2);
const bookFlag = args.indexOf('--book');
const only = bookFlag === -1 ? undefined : args[bookFlag + 1];

// SAFETY: widening the `CLASSES` tuple of string literals to `readonly string[]` is always sound; it only lets `includes` take any CLI argument.
const show = args.find((arg) => (CLASSES as ReadonlyArray<string>).includes(arg));
const packs = await readPacks();
const books = BOOKS.filter((candidate) => only === undefined || candidate === only);

/** The report lines of one book: its counts per class and, when a class is asked for, that class's rows. */
async function report(book: string): Promise<ReadonlyArray<string>> {
  const rows = await readRows(book);
  const missing = rows.filter((row) => !variants(row.name).some((variant) => packs.names.has(foldName(variant))));
  const classified = missing.map((row) => ({ row, class: classifyRemasterCandidate(row, packs.names, packs.text) }));
  const counts = CLASSES.map((name) => `${name} ${classified.filter((item) => item.class === name).length}`);

  const listed =
    show === undefined
      ? []
      : classified.filter((item) => item.class === show).map((item) => `  ${item.row.type}: ${item.row.name}`);

  return [`${book}: ${missing.length} of ${rows.length} rows (${counts.join(', ')})`, ...listed];
}

const reports = await Promise.all(books.map(async (book) => report(book)));
const lines = reports.flat();

console.log(lines.join('\n'));
