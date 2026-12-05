import type { Translation } from '@jsverse/transloco';
import { frontierMessageLoaders } from '@pioneer/frontier';
import { kernelMessageLoaders, Locale } from '@pioneer/shared/kernel';
import type { LocaleMessages } from '@pioneer/shared/web';

import shellMessages from '../i18n/en.json';
import { environment } from './environment';

type Loader = () => Promise<Translation>;

async function german(): Promise<Translation> {
  const { default: messages } = await import('../i18n/de.json');

  return messages;
}

async function french(): Promise<Translation> {
  const { default: messages } = await import('../i18n/fr.json');

  return messages;
}

/** One locale's root messages: the shell's, kernel's and frontier's, and the build environment's. */
function merged(locale: Locale, shell: Loader): Loader {
  return async () => {
    const [own, kernel, frontier, extra] = await Promise.all([
      shell(),
      kernelMessageLoaders[locale](),
      frontierMessageLoaders[locale](),
      environment.messages[locale](),
    ]);

    return { ...own, ...kernel, ...frontier, ...extra };
  };
}

/**
 * Root messages: the shell, kernel problems and validation, frontier, and the build environment's. English is
 * inlined in the first load; `de` and `fr` are chunks fetched when the viewer's locale needs them. Features load
 * their own scope.
 */
export const appMessages: LocaleMessages = {
  [Locale.English]: merged(Locale.English, async () => shellMessages),
  [Locale.German]: merged(Locale.German, german),
  [Locale.French]: merged(Locale.French, french),
};
