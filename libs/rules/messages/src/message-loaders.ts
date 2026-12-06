import en from './i18n/en.json';

type Messages = typeof en.rules;

async function german(): Promise<Messages> {
  const { default: messages } = await import('./i18n/de.json');

  return messages.rules;
}

async function french(): Promise<Messages> {
  const { default: messages } = await import('./i18n/fr.json');

  return messages.rules;
}

/** How to fetch the `rules` messages per locale; `de` and `fr` are their own chunks, fetched when the viewer reads them. */
export const rulesMessageLoaders = {
  en: async (): Promise<Messages> => en.rules,
  de: german,
  fr: french,
};
