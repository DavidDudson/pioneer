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

/** Message lines ordered by a number of their own: a size, a count, where a value falls. */
export interface OrderedLines {
  readonly order: number;
  readonly lines: ReadonlyArray<MessageLine>;
}

/** A count out of a total, with what is counted, already translated. */
export interface Count {
  readonly used: number;
  readonly max: number;
  readonly label: string;
}

/** The message that says what it is given, so words that need no translating sit in a list of message lines. */
const WORDS_MESSAGE = 'rules.messageLine.words';

/** Words as they are (a name, a note already translated) as a message line. */
export function words(text: string): MessageLine {
  return { key: WORDS_MESSAGE, params: { text } };
}

/** A label named by a message key, ordered by where it sits in a closed set (a rank, a rarity) rather than by its words. */
export interface Ranked {
  /** The message key of the label. */
  readonly key: string;
  /** How far along the set it is; lower sorts first. */
  readonly order: number;
}
