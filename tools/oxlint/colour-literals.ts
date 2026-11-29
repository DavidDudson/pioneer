import type { Rule } from 'eslint';
import * as z from 'zod';

import { findColourNotation } from '../colour-literals.ts';

const LIBRARY = /(?:^|\/)libs\//u;

/** Specs, stories, test helpers and the token generator are not shipped UI. */
const EXEMPT = /\.(?:spec|test|stories)\.ts$|\/lib\/testing\/|\/scripts\//u;
const STRING = z.string();

/** What a literal node holds, or a template element's cooked text. */
type LiteralValue = string | number | bigint | boolean | RegExp | null | undefined;

/** Colour is a token: a hex colour or colour function in library code is a hue written outside a theme. */
export const noColourLiteral: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: { description: 'Forbid colour literals in library code; colour comes from tokens' },
    messages: {
      literal:
        '`{{literal}}` is a colour literal. Read a colour token (`var(--fr-…)`); hues belong in a theme file (.claude/rules/frontier/theme.md, "Theme contract").',
    },
    schema: [],
  },
  create(context) {
    if (!LIBRARY.test(context.filename) || EXEMPT.test(context.filename)) {
      return {};
    }

    const check = (node: Rule.Node, value: LiteralValue): void => {
      const text = STRING.safeParse(value);
      const literal = text.success ? findColourNotation(text.data) : undefined;

      if (literal !== undefined) {
        context.report({ node, messageId: 'literal', data: { literal } });
      }
    };

    return {
      Literal(node): void {
        check(node, node.value);
      },
      TemplateElement(node): void {
        check(node, node.value.cooked);
      },
    };
  },
};
