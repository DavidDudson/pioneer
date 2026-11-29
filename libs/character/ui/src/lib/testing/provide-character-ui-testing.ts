import { importProvidersFrom } from '@angular/core';
import type { EnvironmentProviders } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideTranslocoMessageformat } from '@jsverse/transloco-messageformat';
import { frontierMessages } from '@pioneer/frontier';
import { kernelMessages } from '@pioneer/shared/kernel';

import listMessages from '../../i18n/en.json';

/** The `en` messages character UI renders with: its own `characterList` scope, preloaded with the ICU transpiler. */
export function provideCharacterUiI18nTesting(): Array<EnvironmentProviders> {
  return [
    importProvidersFrom(
      TranslocoTestingModule.forRoot({
        langs: { en: { ...kernelMessages, ...frontierMessages, ...listMessages } },
        preloadLangs: true,
        translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
      }),
    ),
    // After the testing module, so ICU replaces its default transpiler.
    provideTranslocoMessageformat(),
  ];
}
