import { describe, expect, test } from 'bun:test';

import { contractProblems, ProblemKind } from './theme-contract.ts';

const SHEET = 'libs/frontier/src/styles/frontier.css';
const THEME = 'libs/frontier/src/styles/themes/frontier.css';
const GENERATED = 'libs/frontier/src/styles/signal.color.css';

function kinds(file: string, css: string): ReadonlyArray<string> {
  return contractProblems(file, css).map(({ kind }) => kind);
}

describe('stylesheets', () => {
  test('pass when colour comes from tokens', () => {
    expect(
      kinds(
        SHEET,
        '.a { background: color-mix(in oklab, var(--color-danger-solid) 30%, transparent); color: var(--color-black); }',
      ),
    ).toEqual([]);
  });

  test.each([
    ['a hex colour', '.a { color: #fff; }'],
    ['oklch()', '.a { color: oklch(0.5 0.1 20); }'],
    ['rgb()', '.a { color: rgb(0 0 0); }'],
    ['a named colour', '.a { background: black; }'],
    ['a named colour inside color-mix', '.a { background: color-mix(in oklab, black 35%, transparent); }'],
  ])('fail %s', (_name, css) => {
    expect(kinds(SHEET, css)).toEqual([ProblemKind.literal]);
  });

  test('pass the named mask exception', () => {
    expect(kinds(SHEET, '.a { mask: linear-gradient(#000 0 0) content-box; }')).toEqual([]);
  });

  test('fail the same literal in another property', () => {
    expect(kinds(SHEET, '.a { background: linear-gradient(#000 0 0); }')).toEqual([ProblemKind.literal]);
  });

  test('pass generated token files', () => {
    expect(kinds(GENERATED, ':root { --fr-damage-fire: oklch(0.7 0.2 40); }')).toEqual([]);
  });
});

describe('theme files', () => {
  test('pass parameters only', () => {
    expect(
      kinds(
        THEME,
        ":root { --fr-ramp-accent-hue: 52; --fr-ramp-accent-chroma: 0.16; }\n:root[data-theme='x'][data-mode='light'] { --fr-font-display: Georgia, serif; }",
      ),
    ).toEqual([]);
  });

  test('fail a token that is not a parameter', () => {
    expect(kinds(THEME, ':root { --fr-surface-base: var(--fr-ramp-neutral-3); }')).toEqual([
      ProblemKind.themeParameter,
    ]);
  });

  test('fail a colour literal as a parameter', () => {
    expect(kinds(THEME, ':root { --fr-ramp-accent-hue: oklch(0.5 0.1 20); }')).toEqual([ProblemKind.themeParameter]);
  });

  test('fail a rule that is not on :root', () => {
    expect(kinds(THEME, '.a { --fr-ramp-accent-hue: 52; }')).toEqual([ProblemKind.themeSelector]);
  });
});
