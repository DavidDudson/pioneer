import { describe, expect, test } from 'bun:test';
import { readdirSync } from 'node:fs';

import { THEMES } from '../libs/frontier/src/lib/theme/theme.ts';

const THEMES_DIR = 'libs/frontier/src/styles/themes';
const ENTRY = 'libs/frontier/src/styles/frontier.css';
const BOOT = 'apps/web/src/index.html';
const BOOT_LIST = /const themes = \[(?<names>[^\]]*)\];/u;
const IMPORT = /@import '\.\/themes\/(?<name>[a-z-]+)\.css';/gu;

const names = THEMES.map(({ name }) => name);

async function bootList(): Promise<ReadonlyArray<string>> {
  const html = await Bun.file(BOOT).text();
  const list = BOOT_LIST.exec(html)?.groups?.['names'];

  if (list === undefined) {
    throw new Error(`${BOOT}: no "const themes = [...]" allow-list found`);
  }

  return [...list.matchAll(/'(?<name>[^']+)'/gu)].flatMap((match) => match.groups?.['name'] ?? []);
}

describe('theme registry', () => {
  test('has one entry per theme name, each with a message key', () => {
    expect(new Set(names).size).toBe(names.length);

    for (const { name, label } of THEMES) {
      expect(label).toBe(`frontier.theme.${name}`);
    }
  });

  test('matches the files in styles/themes', () => {
    const files = readdirSync(THEMES_DIR)
      .filter((file) => file.endsWith('.css'))
      .map((file) => file.replace(/\.css$/u, ''));

    expect([...files].toSorted()).toEqual([...names].toSorted());
  });

  test('matches the themes frontier.css imports', async () => {
    const css = await Bun.file(ENTRY).text();
    const imported = [...css.matchAll(IMPORT)].flatMap((match) => match.groups?.['name'] ?? []);
    expect([...imported].toSorted()).toEqual([...names].toSorted());
  });

  test("matches the boot script's allow-list in apps/web/src/index.html", async () => {
    expect(await bootList()).toEqual(names);
  });
});
