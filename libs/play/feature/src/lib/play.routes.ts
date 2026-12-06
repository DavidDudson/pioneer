import type { Routes } from '@angular/router';
import { rollMessageLoaders } from '@pioneer/play/ui';
import { diceMessageLoaders } from '@pioneer/rules/dice';
import { engineMessageLoaders } from '@pioneer/rules/engine';
import { formulaMessageLoaders } from '@pioneer/rules/formula';
import { grantsMessageLoaders } from '@pioneer/rules/grants';
import { rulesMessageLoaders } from '@pioneer/rules/messages';
import { predicateMessageLoaders } from '@pioneer/rules/predicate';
import { Locale } from '@pioneer/shared/kernel';
import { loadWithMessages, provideMessageScope } from '@pioneer/shared/web';

/**
 * Lazy routes for solo play and the rules playground. Rules text from `rules/dice`, `rules/sdk`,
 * `rules/formula`, `rules/predicate`, `rules/engine` and `rules/grants` loads as their own `dice`, `rules`,
 * `formula`, `predicate`, `engine` and `grants` scopes.
 */
export const playRoutes: Routes = [
  {
    path: '',
    providers: [
      provideMessageScope('play', {
        [Locale.English]: async () => import('../i18n/en.json'),
        [Locale.German]: async () => import('../i18n/de.json'),
        [Locale.French]: async () => import('../i18n/fr.json'),
      }),
      provideMessageScope('roll', rollMessageLoaders),
      provideMessageScope('dice', diceMessageLoaders),
      provideMessageScope('rules', rulesMessageLoaders),
      provideMessageScope('formula', formulaMessageLoaders),
      provideMessageScope('predicate', predicateMessageLoaders),
      provideMessageScope('engine', engineMessageLoaders),
      provideMessageScope('grants', grantsMessageLoaders),
    ],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dice' },
      {
        path: 'dice',
        loadComponent: loadWithMessages(async () => {
          const { DicePlaygroundPage } = await import('./dice/dice-playground-page/dice-playground-page.component');

          return DicePlaygroundPage;
        }),
      },
      {
        path: 'rules',
        loadComponent: loadWithMessages(async () => {
          const { RulesPlaygroundPage } = await import('./rules/rules-playground-page/rules-playground-page.component');

          return RulesPlaygroundPage;
        }),
      },
    ],
  },
];
