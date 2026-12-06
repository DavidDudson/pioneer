import en from './i18n/en.json';

type Messages = typeof en.characterList;

async function german(): Promise<Messages> {
  const { default: messages } = await import('./i18n/de.json');

  return messages.characterList;
}

async function french(): Promise<Messages> {
  const { default: messages } = await import('./i18n/fr.json');

  return messages.characterList;
}

/** How to fetch the `characterList` messages per locale; `de` and `fr` are their own chunks, fetched when the viewer reads them. */
export const characterListMessageLoaders = {
  en: async (): Promise<Messages> => en.characterList,
  de: german,
  fr: french,
};
