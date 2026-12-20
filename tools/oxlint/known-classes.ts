import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import type { Rule } from 'eslint';
import { __unstable__loadDesignSystem as loadDesignSystem } from 'tailwindcss';
import * as z from 'zod';

import { holdsClasses } from './class-slots.ts';
import type { AstNode } from './class-slots.ts';

const FRONTIER = /(?:^|\/)libs\/frontier\//u;
const ENTRY = path.resolve(import.meta.dirname, '../../libs/frontier/src/styles/frontier.css');
const TAILWIND_SHEET = 'tailwindcss';
const STRING = z.string();
const BUILDERS = new Set(['cva', 'cx']);
const CLASS_KEYS = new Set(['class', 'className']);

/** Markers other utilities select on (`group-hover:`, `peer-checked:`): no CSS of their own, so Tailwind generates none. */
const MARKERS = ['group', 'peer'];

/** What a literal node holds, or a template element's cooked text. */
type LiteralValue = string | number | bigint | boolean | RegExp | null | undefined;

/** Where an `@import` points: Tailwind's own sheets come from its package, the rest from beside the importer. */
function locate(id: string, base: string): string {
  if (id !== TAILWIND_SHEET && !id.startsWith(`${TAILWIND_SHEET}/`)) {
    return path.resolve(base, id);
  }

  const sheet = id === TAILWIND_SHEET ? `${TAILWIND_SHEET}/index.css` : id.replace(/(?<!\.css)$/u, '.css');

  return fileURLToPath(import.meta.resolve(sheet));
}

/**
 * Tailwind's own design system, built from frontier.css, answers whether a class generates CSS. It is loaded once,
 * when the plugin is, so the rule below stays synchronous. `__unstable__loadDesignSystem` is the entry Tailwind's own
 * tooling (the language server, the prettier plugin) uses; pin tailwindcss and check this when it moves.
 */
const designSystem = await loadDesignSystem(readFileSync(ENTRY, 'utf8'), {
  base: path.dirname(ENTRY),
  loadStylesheet: async (id, base) => {
    const sheet = locate(id, base);

    return { path: sheet, base: path.dirname(sheet), content: readFileSync(sheet, 'utf8') };
  },
});

function split(value: LiteralValue): ReadonlyArray<string> {
  const text = STRING.safeParse(value);

  return text.success ? text.data.split(/\s+/u).filter((token) => token !== '') : [];
}

function isMarker(name: string): boolean {
  return MARKERS.some((marker) => name === marker || name.startsWith(`${marker}/`));
}

/** The classes of `candidates` Tailwind generates no CSS for, in order. */
export function unknownClasses(candidates: ReadonlyArray<string>): ReadonlyArray<string> {
  const generated = designSystem.candidatesToCss([...candidates]);

  return candidates.filter((candidate, index) => generated[index] === null && !isMarker(candidate));
}

/** The name of a property key, written bare or quoted. */
function keyName(key: AstNode | undefined): string | undefined {
  return key?.name ?? STRING.safeParse(key?.value).data;
}

/** The property name `node` sits under, as a list of none or one. */
function propertyKey(node: AstNode): ReadonlyArray<string> {
  const key = node.type === 'Property' ? keyName(node.key) : undefined;

  return key === undefined ? [] : [key];
}

/** `keys` are the property names around a string, innermost first. */
function selectorFree(keys: ReadonlyArray<string>): boolean {
  const [innermost = ''] = keys;

  return !keys.includes('defaultVariants') && (!keys.includes('compoundVariants') || CLASS_KEYS.has(innermost));
}

/** A `cva()` / `cx()` argument outside the selectors, or a component's `host.class`. */
function inClassSlot(callee: string, keys: ReadonlyArray<string>): boolean {
  return BUILDERS.has(callee) ? selectorFree(keys) : keys[0] === 'class' && keys[1] === 'host';
}

/** Whether `child` can add a class to `parent`'s value: a comparison, a condition and a `${…}` fragment cannot. */
function contributes(parent: AstNode, child: AstNode): boolean {
  if (parent.type === 'BinaryExpression') {
    return false;
  }

  if (parent.type === 'ConditionalExpression') {
    return parent.test !== child;
  }

  return !(parent.type === 'TemplateLiteral' && parent.expressions?.includes(child) === true);
}

/** What `parent` settles about a string below it: undefined while the walk should go on. */
function verdict(parent: AstNode, child: AstNode, keys: ReadonlyArray<string>): boolean | undefined {
  if (!contributes(parent, child)) {
    return false;
  }

  if (parent.type === 'CallExpression') {
    return inClassSlot(parent.callee?.name ?? '', keys);
  }

  return parent.type === 'TSSatisfiesExpression' ? selectorFree(keys) : undefined;
}

/**
 * Whether a string is a class name rather than a variant selector. `holdsClasses` takes in everything inside `cva()`
 * and `cx()`; here a type (`Record<Tone | 'inherit', string>`), a call that is not one of them
 * (`dataCellVariants({ role: 'header' })`), a `defaultVariants` value and a `compoundVariants` condition
 * (`size: 'xs'`) are selectors, and only a compound variant's `class` is a class.
 */
function isClassName(node: AstNode): boolean {
  if (node.parent?.type === 'TSLiteralType' || !holdsClasses(node)) {
    return false;
  }

  const keys: Array<string> = [];
  let current = node;

  while (current.parent !== undefined && current.parent !== null) {
    const { parent } = current;

    const settled = verdict(parent, current, keys);

    if (settled !== undefined) {
      return settled;
    }

    keys.push(...propertyKey(parent));

    current = parent;
  }

  return selectorFree(keys);
}

/**
 * A class Tailwind generates nothing for is a typo or a removed token, and it fails silently: `border-lg` names no
 * width, so the border it was meant to draw never appears. Checked against the design system built from frontier.css,
 * in the class strings of `cva()` / `cx()` calls, `host.class` and `satisfies` maps.
 */
export const knownClasses: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: { description: 'Require every frontier class to generate CSS in frontier.css' },
    messages: {
      unknown:
        '`{{name}}` generates no CSS: Tailwind has no such utility or variant in frontier.css. Check the spelling or add the token.',
    },
    schema: [],
  },
  create(context) {
    if (!FRONTIER.test(context.filename)) {
      return {};
    }

    const report = (node: Rule.Node, tokens: ReadonlyArray<string>): void => {
      if (isClassName(node)) {
        for (const name of unknownClasses(tokens)) {
          context.report({ node, messageId: 'unknown', data: { name } });
        }
      }
    };

    return {
      Literal(node): void {
        report(node, split(node.value));
      },
      TemplateElement(node): void {
        // A template's first and last token may continue into a `${…}`, so it is not a whole class.
        const text = node.value.cooked ?? '';
        const first = node.parent.type === 'TemplateLiteral' && node.parent.quasis[0] === node;
        const tokens = split(text);
        const skipFirst = !first && !/^\s/u.test(text) ? 1 : 0;
        const skipLast = !node.tail && !/\s$/u.test(text) ? 1 : 0;

        report(node, tokens.slice(skipFirst, tokens.length - skipLast));
      },
    };
  },
};
