import en from './i18n/en.json';

type Messages = typeof en.roll;

async function german(): Promise<Messages> {
  const { default: messages } = await import('./i18n/de.json');

  return messages.roll;
}

async function french(): Promise<Messages> {
  const { default: messages } = await import('./i18n/fr.json');

  return messages.roll;
}

/** How to fetch the `roll` messages per locale; `de` and `fr` are their own chunks, fetched when the viewer reads them. */
export const rollMessageLoaders = {
  en: async (): Promise<Messages> => en.roll,
  de: german,
  fr: french,
};
