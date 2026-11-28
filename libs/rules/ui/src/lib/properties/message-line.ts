import type { MessageParams } from '@pioneer/shared/kernel';

/** A message key and what fills it, for a value that is words in the viewer's language but has parameters. */
export interface MessageLine {
  readonly key: string;
  readonly params?: MessageParams | undefined;
}

/** A number shown through a message (`{{value}} HP`), ordered by the number. */
export interface Amount {
  /** The message key; it holds `{{value}}`. */
  readonly key: string;
  readonly value: number;
}

/** The message that says what it is given, so words that need no translating sit in a list of message lines. */
const WORDS_MESSAGE = 'rules.messageLine.words';

/** Words as they are (a name, a note already translated) as a message line. */
export function words(text: string): MessageLine {
  return { key: WORDS_MESSAGE, params: { text } };
}
