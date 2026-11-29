/**
 * ESLint runs on Angular templates (*.html) only; oxlint owns all TypeScript.
 * No Rust linter can parse Angular templates yet (see AGENTS.md#tooling).
 */
import angular from 'angular-eslint';
import type { Linter } from 'eslint';
import { defineConfig } from 'eslint/config';

import { noBareTraitBadge } from './tools/eslint/no-bare-trait-badge';
import { noInterruptions } from './tools/eslint/no-interruptions';
import { noLiteralText } from './tools/eslint/no-literal-text';
import { noNativeElements } from './tools/eslint/no-native-elements';
import { noTemplateStyling } from './tools/eslint/no-template-styling';
import { numericFigures } from './tools/eslint/numeric-figures';

const config: Array<Linter.Config> = defineConfig([
  { ignores: ['dist/**', 'coverage/**', '.angular/**', '.nx/**', '**/storybook-static/**', 'apps/web/src/index.html'] },
  { files: ['**/*.html'], extends: [...angular.configs.templateAll, ...angular.configs.templateAccessibility] },
  {
    files: ['**/*.html'],
    plugins: {
      pioneer: {
        rules: {
          'no-template-styling': noTemplateStyling,
          'no-bare-trait-badge': noBareTraitBadge,
          'no-interruptions': noInterruptions,
          'no-native-elements': noNativeElements,
          'no-literal-text': noLiteralText,
          'numeric-figures': numericFigures,
        },
      },
    },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'pioneer/no-template-styling': 'error',
      'pioneer/no-bare-trait-badge': 'error',
      'pioneer/no-interruptions': 'error',
      'pioneer/no-native-elements': 'error',
      'pioneer/no-literal-text': 'error',
      'pioneer/numeric-figures': 'error',
      // Superseded by pioneer/no-literal-text: Pioneer uses Transloco message keys, not Angular's i18n attribute.
      '@angular-eslint/template/i18n': 'off',
      // Signals are called in templates by design.
      '@angular-eslint/template/no-call-expression': 'off',
    },
  },
  {
    // ADR-0054: features pick with a table picker. The dropdowns stay in frontier for a future short list.
    files: ['**/*.html'],
    ignores: ['libs/frontier/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: '[name=/^fr-select(-field)?$/]',
          message:
            'Dropdowns are not used in features (ADR-0054). Use `pio-option-picker` or `fr-picker` inside `fr-field`.',
        },
      ],
    },
  },
]);

export default config;
