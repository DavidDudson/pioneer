import type { Routes } from '@angular/router';
import { legalCachesMessageLoaders } from '@pioneer/legal/ui';
import { rulesMessageLoaders } from '@pioneer/rules/messages';
import { Locale } from '@pioneer/shared/kernel';
import { loadWithMessages, provideMessageScope } from '@pioneer/shared/web';

/** Lazy routes for the public Legal page (ADR-0007): no account, no guard. */
export const legalRoutes: Routes = [
  {
    path: '',
    providers: [
      provideMessageScope('legal', {
        [Locale.English]: async () => import('../i18n/en.json'),
        [Locale.German]: async () => import('../i18n/de.json'),
        [Locale.French]: async () => import('../i18n/fr.json'),
      }),
      provideMessageScope('legalCaches', legalCachesMessageLoaders),
      // Book titles, publishers and licences.
      provideMessageScope('rules', rulesMessageLoaders),
    ],
    loadComponent: loadWithMessages(async () => {
      const { LegalPage } = await import('./legal-page/legal-page.component');

      return LegalPage;
    }),
  },
];
