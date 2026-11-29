import path from 'node:path';

import { Glob } from 'bun';
import type * as z from 'zod';

import { CorePack, PackFile } from './schemas.ts';
import type { Entry } from './schemas.ts';

export const ROOT = path.join(import.meta.dir, '..', '..');

/** Files that are not production sources: nothing in them counts as a consumer. */
const NOT_SOURCE = /\.(?:test|spec|stories|bench|property|fixtures?)\.|\/testing\//u;

export async function listFiles(dir: string, pattern: string): Promise<Array<string>> {
  const found = await Array.fromAsync(new Glob(pattern).scan({ cwd: path.join(ROOT, dir) }));

  return found.map((file) => path.join(dir, file)).toSorted();
}

export async function readText(file: string): Promise<string> {
  return Bun.file(path.join(ROOT, file)).text();
}

/** The file's JSON through `schema`, or undefined when it does not match. */
export async function readParsed<Schema extends z.ZodType>(
  file: string,
  schema: Schema,
): Promise<z.output<Schema> | undefined> {
  const raw: unknown = await Bun.file(path.join(ROOT, file)).json();
  const result = schema.safeParse(raw);

  return result.success ? result.data : undefined;
}

export interface Packs {
  readonly entries: ReadonlyArray<Entry>;
  /** Pack files that did not parse as entries. */
  readonly skipped: number;
}

export async function loadPacks(): Promise<Packs> {
  const files = await listFiles('content/packs', '**/*.json');

  const parsed = await Promise.all(
    files.filter((file) => !file.endsWith('/pack.json')).map(async (file) => readParsed(file, PackFile)),
  );

  return {
    entries: parsed.flatMap((entries) => entries ?? []),
    skipped: parsed.filter((each) => each === undefined).length,
  };
}

/** The roll option namespaces the core rules pack lists, with their kind. */
export async function loadNamespaces(): Promise<ReadonlyMap<string, string>> {
  const core = await readParsed('content/packs/core-rules/pack.json', CorePack);

  return new Map(Object.entries(core?.rollOptionNamespaces ?? {}));
}

/** Production source text by repo-relative path. */
export async function loadSources(): Promise<ReadonlyMap<string, string>> {
  const groups = await Promise.all([
    listFiles('libs', '**/src/**/*.ts'),
    listFiles('apps', '**/src/**/*.ts'),
    listFiles('libs', '**/src/**/*.html'),
  ]);

  const files = groups.flat().filter((file) => !NOT_SOURCE.test(file));
  const texts = await Promise.all(files.map(async (file) => readText(file)));

  return new Map(files.map((file, index) => [file, texts[index] ?? ''] as const));
}
