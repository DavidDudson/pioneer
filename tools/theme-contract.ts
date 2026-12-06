/**
 * The theme contract for frontier's stylesheets (.claude/rules/frontier/theme.md, "Theme contract"):
 * - no colour literal outside `styles/themes/` and the generated token files, bar the named exceptions below;
 * - a theme file holds parameters only: each role's hue and chroma, and an optional display face.
 */
import { parse } from 'postcss';

import { findCssColourLiteral } from './colour-literals.ts';

export const ProblemKind = {
  literal: 'literal',
  themeParameter: 'themeParameter',
  themeSelector: 'themeSelector',
} as const;

export type ProblemKind = (typeof ProblemKind)[keyof typeof ProblemKind];

export interface ContractProblem {
  readonly kind: ProblemKind;
  readonly file: string;
  readonly message: string;
}

/** A literal that stays, with why. Matched on the file's path suffix, the property and the literal itself. */
interface NamedException {
  readonly file: string;
  readonly property: string;
  readonly literal: string;
  readonly reason: string;
}

const NAMED_EXCEPTIONS: ReadonlyArray<NamedException> = [
  {
    file: 'libs/frontier/src/styles/frontier.css',
    property: 'mask',
    literal: '#000',
    reason: 'A mask gradient is read for its alpha only, so its colour never shows.',
  },
];

const THEME_FILE = /(?:^|\/)styles\/themes\//u;
const GENERATED_FILE = /(?:^|\/)(?:primitives|signal)\.color\.css$/u;
const THEME_PARAMETER = /^--fr-(?:ramp-(?:neutral|accent|danger|success|warning|info)-(?:hue|chroma)|font-display)$/u;
const NUMBER = /^\d*\.?\d+$/u;
const FONT_DISPLAY = '--fr-font-display';
const ROOT_CONDITION = /:not\(\[data-mode=[^\]]+\]\)|\[data-(?:theme|mode)=[^\]]+\]/gu;

/** Whether a selector is `:root`, narrowed only by data-theme or data-mode conditions. */
function isThemeSelector(selector: string): boolean {
  return selector.trim().replaceAll(ROOT_CONDITION, '') === ':root';
}

function isException(file: string, property: string, literal: string): boolean {
  return NAMED_EXCEPTIONS.some(
    (exception) => file.endsWith(exception.file) && exception.property === property && exception.literal === literal,
  );
}

function themeProblems(file: string, css: string): Array<ContractProblem> {
  const problems: Array<ContractProblem> = [];

  const root = parse(css);

  root.walkAtRules((atRule) => {
    problems.push({
      kind: ProblemKind.themeSelector,
      file,
      message: `@${atRule.name} is not allowed in a theme file. A theme holds \`:root\` parameter rules only.`,
    });
  });

  for (const node of root.nodes.filter((child) => child.type === 'decl')) {
    problems.push({
      kind: ProblemKind.themeParameter,
      file,
      message: `${node.toString()} sits outside a \`:root\` rule.`,
    });
  }

  root.walkRules((rule) => {
    const badSelector = rule.selectors.find((selector) => !isThemeSelector(selector));

    if (badSelector !== undefined) {
      problems.push({
        kind: ProblemKind.themeSelector,
        file,
        message: `${badSelector} is not a theme selector. A theme styles \`:root\` only, narrowed by data-theme or data-mode.`,
      });
    }

    for (const node of rule.nodes.filter((child) => child.type === 'decl')) {
      const isParameter = THEME_PARAMETER.test(node.prop);
      const isValidValue = node.prop === FONT_DISPLAY || NUMBER.test(node.value.trim());

      if (!isParameter || !isValidValue) {
        problems.push({
          kind: ProblemKind.themeParameter,
          file,
          message: `${node.prop}: ${node.value} is not a theme parameter. A theme sets each role's hue and chroma (numbers) and an optional ${FONT_DISPLAY}.`,
        });
      }
    }
  });

  return problems;
}

function literalProblems(file: string, css: string): Array<ContractProblem> {
  const problems: Array<ContractProblem> = [];

  parse(css).walkDecls((decl) => {
    const literal = findCssColourLiteral(decl.value);

    if (literal !== undefined && !isException(file, decl.prop, literal)) {
      problems.push({
        kind: ProblemKind.literal,
        file,
        message: `${decl.prop}: ${decl.value} holds the colour literal \`${literal}\`. Use a colour token; hues belong in a theme file.`,
      });
    }
  });

  return problems;
}

/** What one stylesheet breaks of the theme contract. Generated token files are exempt. */
export function contractProblems(file: string, css: string): ReadonlyArray<ContractProblem> {
  if (GENERATED_FILE.test(file)) {
    return [];
  }

  return THEME_FILE.test(file) ? themeProblems(file, css) : literalProblems(file, css);
}
