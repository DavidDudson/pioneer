import { describe, expect, test } from 'bun:test';

import { Linter } from 'eslint';
import tseslint from 'typescript-eslint';

import plugin from './pioneer-plugin.ts';

const COMPONENT = 'libs/frontier/src/lib/feedback/screen-flash/screen-flash.component.ts';

function messagesFor(code: string, filename = COMPONENT): ReadonlyArray<string> {
  const linter = new Linter();

  const messages = linter.verify(
    code,
    [
      {
        files: ['**/*.ts'],
        languageOptions: { sourceType: 'module', parser: tseslint.parser },
        plugins: { pioneer: plugin },
        rules: { 'pioneer/known-classes': 'error' },
      },
    ],
    filename,
  );

  return messages.map(({ message }) => message.split(' generates')[0] ?? message);
}

describe('pioneer/known-classes', () => {
  test.each([
    ['a utility with no CSS', "const a = cva('border-lg block');", ['`border-lg`']],
    ['a misspelt token', "const a = cva('text-capton');", ['`text-capton`']],
    ['a variant map entry', "const a = { a: 'gap-huge' } satisfies Record<'a', string>;", ['`gap-huge`']],
    ['host class', "const a = { host: { class: 'p-nope' } };", ['`p-nope`']],
    ['a quoted host class key', "@Component({ host: { 'class': 'p-nope' } }) class A {}", ['`p-nope`']],
    [
      'a satisfies map in a callback',
      "const a = computed(() => ({ primary: 'gap-typo' }) satisfies Record<string, string>);",
      ['`gap-typo`'],
    ],
    ['a class branch of a condition', "const a = cx(ok ? 'block' : 'border-lg');", ['`border-lg`']],
    ['a decorator host class', "@Component({ host: { class: 'p-nope' } }) class A {}", ['`p-nope`']],
    ['a whole class beside an interpolation', `const a = cva(\`block border-lg \${x}\`);`, ['`border-lg`']],
    ['a class after a continued token', `const a = cva(\`\${x}-lg border-lg\`);`, ['`border-lg`']],
    ['an unknown variant', "const a = cx('nope:flex');", ['`nope:flex`']],
    [
      'a compound variant class',
      "const a = cva('', { compoundVariants: [{ size: 'xs', class: 'px-huge' }] });",
      ['`px-huge`'],
    ],
  ])('fails %s', (_name, code, expected) => {
    expect(messagesFor(code)).toStrictEqual(expected);
  });

  test.each([
    ['frontier tokens', "const a = cva('flex gap-sm text-body bg-surface-raised hover:bg-accent-subtle');"],
    ['a custom variant', "const a = cva('highlighted:bg-surface-sunken');"],
    ['a marker', "const a = cva('group peer group/row');"],
    ['an empty variant', "const a = cva('', { variants: { tone: { none: '' } } });"],
    ['a compound variant selector', "const a = cva('', { compoundVariants: [{ size: 'xs', class: 'px-xs' }] });"],
    ['a quoted default variant key', "const a = cva('', { 'defaultVariants': { tone: 'inherit' } });"],
    ['a string inside a template expression', `const a = cx(\`gap-\${ok ? 'sm' : 'md'}\`);`],
    ['a map of messages with as const', "const a = { is: 'frontier.is' } as const satisfies Record<'is', string>;"],
    ['a comparison operand', "const a = cx(kind === 'header' ? 'block' : 'hidden');"],
    ['a default variant', "const a = cva('', { defaultVariants: { tone: 'inherit' } });"],
    ['a union type in a map', "const a = { inherit: '' } satisfies Record<Tone | 'inherit', string>;"],
    ['a variant call argument', "const a = cx(variants({ role: 'header' }));"],
    ['a string outside a class slot', "const a = 'border-lg';"],
    ['a template part that continues', `const a = cva(\`block gap-\${x}\`);`],
  ])('passes %s', (_name, code) => {
    expect(messagesFor(code)).toStrictEqual([]);
  });

  test('ignores code outside frontier', () => {
    expect(messagesFor("const a = cva('border-lg');", 'libs/play/ui/src/lib/x.ts')).toStrictEqual([]);
  });
});
