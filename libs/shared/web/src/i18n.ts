import {
  inject,
  Injectable,
  InjectionToken,
  isDevMode,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import type { EnvironmentProviders } from '@angular/core';
import { provideTransloco, TRANSLOCO_TRANSPILER, TranslocoService } from '@jsverse/transloco';
import type { Translation, TranslocoLoader } from '@jsverse/transloco';
import { Locale, SOURCE_LOCALE } from '@pioneer/shared/kernel';

import { LazyIcuTranspiler } from './lazy-icu-transpiler';
import { LocalePreferences } from './locale-preferences';
import { loaderFor, PSEUDO_LOCALE, pseudoLocaleActivator } from './pseudo-locale-loader';
import { rememberLoadedLanguages } from './remember-loaded-languages';

/** How to fetch each locale's root messages. Keys are ICU MessageFormat strings. */
export type LocaleMessages = Readonly<Record<Locale, () => Promise<Translation>>>;

/**
 * What a provider accepts: the source locale always, the others when there are some. A test gives `en` alone; the app
 * and shipped features give every {@link LocaleMessages} locale, so a new `Locale` is a type error at their sites.
 */
export type RootLocaleMessages = Readonly<Partial<LocaleMessages> & Pick<LocaleMessages, typeof SOURCE_LOCALE>>;

const LOCALE_MESSAGES = new InjectionToken<RootLocaleMessages>('LOCALE_MESSAGES');

@Injectable()
class MessageLoader implements TranslocoLoader {
  readonly #messages = inject(LOCALE_MESSAGES);
  readonly #icu = inject(LazyIcuTranspiler);

  public async getTranslation(lang: string): Promise<Translation> {
    // Messages are ICU strings: none may exist before the compiler that reads them.
    const [translation] = await Promise.all([loaderFor(this.#messages, lang)(), this.#icu.load()]);

    return translation;
  }
}

/**
 * Runtime i18n: one build, locale switched by the signed-in account (`AccountPreferences` calls `LocalePreferences.adopt`).
 * The viewer's locale loads before bootstrap so the shell never renders keys.
 */
export function provideI18n(messages: RootLocaleMessages): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: LOCALE_MESSAGES, useValue: messages },
    provideTransloco({
      config: {
        availableLangs: isDevMode() ? [...Object.values(Locale), PSEUDO_LOCALE] : Object.values(Locale),
        defaultLang: SOURCE_LOCALE,
        fallbackLang: SOURCE_LOCALE,
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
        missingHandler: { useFallbackTranslation: true, logMissingKey: isDevMode() },
      },
      loader: MessageLoader,
    }),
    LazyIcuTranspiler,
    { provide: TRANSLOCO_TRANSPILER, useExisting: LazyIcuTranspiler },
    provideAppInitializer(() => {
      rememberLoadedLanguages(inject(TranslocoService));
    }),
    provideAppInitializer(async () => {
      const preferences = inject(LocalePreferences);
      const activatePseudoLocale = pseudoLocaleActivator();
      await preferences.apply();
      await activatePseudoLocale();
    }),
  ]);
}
