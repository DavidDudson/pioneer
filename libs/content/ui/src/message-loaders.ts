import en from './i18n/en.json';

type Messages = typeof en.contentBrowser;

async function german(): Promise<Messages> {
  const { default: messages } = await import('./i18n/de.json');

  return messages.contentBrowser;
}

async function french(): Promise<Messages> {
  const { default: messages } = await import('./i18n/fr.json');

  return messages.contentBrowser;
}

/** How to fetch the `contentBrowser` messages per locale; `de` and `fr` are their own chunks, fetched when the viewer reads them. */
export const contentBrowserMessageLoaders = {
  en: async (): Promise<Messages> => en.contentBrowser,
  de: german,
  fr: french,
};
