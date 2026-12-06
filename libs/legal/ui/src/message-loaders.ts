import en from './i18n/en.json';

type Messages = typeof en.legalCaches;

async function german(): Promise<Messages> {
  const { default: messages } = await import('./i18n/de.json');

  return messages.legalCaches;
}

async function french(): Promise<Messages> {
  const { default: messages } = await import('./i18n/fr.json');

  return messages.legalCaches;
}

/** How to fetch the `legalCaches` messages per locale; `de` and `fr` are their own chunks, fetched when the viewer reads them. */
export const legalCachesMessageLoaders = {
  en: async (): Promise<Messages> => en.legalCaches,
  de: german,
  fr: french,
};
