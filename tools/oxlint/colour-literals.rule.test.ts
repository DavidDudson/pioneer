import { describe, expect, test } from 'bun:test';

import { Linter } from 'eslint';

import plugin from './pioneer-plugin.ts';

const COMPONENT = 'libs/play/ui/src/lib/roll-stage/dice-roller.ts';

function messagesFor(code: string, filename: string): ReadonlyArray<string> {
  const linter = new Linter();

  const messages = linter.verify(
    code,
    [
      {
        files: ['**/*.ts'],
        languageOptions: { sourceType: 'module' },
        plugins: { pioneer: plugin },
        rules: { 'pioneer/no-colour-literal': 'error' },
      },
    ],
    filename,
  );

  return messages.map(({ message }) => message);
}

describe('pioneer/no-colour-literal', () => {
  test.each([
    ['a hex colour', "const a = '#111111';"],
    ['oklch()', "const a = 'oklch(0.5 0.1 20)';"],
    ['rgb() in a template', 'const a = `rgb(0 0 0)`;'],
  ])('fails %s', (_name, code) => {
    expect(messagesFor(code, COMPONENT)).toHaveLength(1);
  });

  test('passes a token reference', () => {
    expect(messagesFor("const a = 'var(--fr-shade)';", COMPONENT)).toEqual([]);
  });

  test('passes specs and test helpers', () => {
    expect(messagesFor("const a = '#fff';", 'libs/play/ui/src/lib/x.spec.ts')).toEqual([]);
    expect(messagesFor("const a = '#fff';", 'libs/frontier/src/lib/testing/story-images.ts')).toEqual([]);
  });
});
