/**
 * A frontier component that cuts text off with an ellipsis (`truncate`, `line-clamp-*`) shows the full text in a
 * tooltip: the element carrying the class also carries `frFullTextTip`. Fails on a component that truncates without it.
 */
import { describe, expect, test } from 'bun:test';

import { Glob } from 'bun';

const ROOT = 'libs/frontier/src/lib';

const TRUNCATING = /(?<![\w-])(?:truncate|line-clamp-\d)(?![\w-])/u;
const TIP = 'frFullTextTip';

/** Class maps shared by several components: the templates that apply them carry the tip instead. */
const SHARED = new Map<string, ReadonlyArray<string>>([
  ['text/text.variants.ts', ['text/text/text.component.html', 'text/heading/heading.component.html']],
]);

function partners(source: string): ReadonlyArray<string> {
  return SHARED.get(source) ?? [source.replace(/\.ts$/u, '.html'), source];
}

async function read(path: string): Promise<string> {
  const file = Bun.file(`${ROOT}/${path}`);
  const exists = await file.exists();

  return exists ? file.text() : '';
}

/** The file when it truncates text and none of its templates carries the tip. */
async function untipped(source: string): Promise<ReadonlyArray<string>> {
  const own = await read(source);
  const texts = await Promise.all(partners(source).map(async (path) => read(path)));

  return TRUNCATING.test(own) && !texts.some((text) => text.includes(TIP)) ? [source] : [];
}

describe('truncated text has a tooltip', () => {
  test('every file that truncates text is covered by frFullTextTip', async () => {
    const files = await Array.fromAsync(new Glob('**/*.ts').scan({ cwd: ROOT }));
    const sources = files.filter((file) => !/\.(?:spec|stories)\.ts$/u.test(file) && !file.startsWith('testing/'));
    const found = await Promise.all(sources.map(async (source) => untipped(source)));
    const missing = found.flat();

    expect(missing).toStrictEqual([]);
  });
});
