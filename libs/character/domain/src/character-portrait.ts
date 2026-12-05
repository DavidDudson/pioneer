/* oxlint-disable pioneer/no-primitive-domain-types -- reads the first bytes of a file as text and numbers, which are not domain values */
import * as z from 'zod';

/** The most bytes of PNG a portrait takes, before it is encoded as base64. */
export const PORTRAIT_MAX_BYTES = 262_144;

const BASE64_BYTES_PER_GROUP = 3;
const BASE64_CHARS_PER_GROUP = 4;

/** The longest base64 text a portrait of the most bytes encodes to. */
export const PORTRAIT_MAX_LENGTH = Math.ceil(PORTRAIT_MAX_BYTES / BASE64_BYTES_PER_GROUP) * BASE64_CHARS_PER_GROUP;

/** Why a file is not a portrait. */
export const PortraitProblem = {
  /** Not a PNG: the signature or the header is wrong. */
  NotPng: 'notPng',
  /** A PNG whose width is not its height. */
  NotSquare: 'notSquare',
  /** More than `PORTRAIT_MAX_BYTES`. */
  TooLarge: 'tooLarge',
} as const;

export type PortraitProblem = (typeof PortraitProblem)[keyof typeof PortraitProblem];

const HIGH_BIT_BYTE = 137;
const SUB_BYTE = 26;

/** The eight bytes every PNG starts with. */
const PNG_SIGNATURE = `${String.fromCodePoint(HIGH_BIT_BYTE)}PNG\r\n${String.fromCodePoint(SUB_BYTE)}\n`;

/** The header chunk's type, which comes first after the signature. */
const HEADER_CHUNK = 'IHDR';

/** Base64 characters that hold the signature, the header's length and type, the width and the height: 24 bytes. */
const HEADER_CHARS = 32;

const TYPE_START = 12;
const WIDTH_START = 16;
const HEIGHT_START = 20;
const HEADER_END = 24;
const BYTE = 256;

/** A big-endian 32 bit number from the four bytes of `header` at `start`. */
function wordAt(header: string, start: number): number {
  let word = 0;

  for (let index = start; index < start + HEADER_END - HEIGHT_START; index += 1) {
    word = word * BYTE + (header.codePointAt(index) ?? 0);
  }

  return word;
}

/** The first bytes of a base64 text as a binary string, or undefined when it is not base64. */
function headerOf(base64: string): string | undefined {
  try {
    return atob(base64.slice(0, HEADER_CHARS));
  } catch {
    return undefined;
  }
}

/** What is wrong with a PNG given as base64: undefined when it is a square PNG no larger than the cap. */
export function portraitProblem(base64: string): PortraitProblem | undefined {
  if (base64.length > PORTRAIT_MAX_LENGTH) {
    return PortraitProblem.TooLarge;
  }

  const header = headerOf(base64);

  if (
    header?.length !== HEADER_END ||
    !header.startsWith(PNG_SIGNATURE) ||
    header.slice(TYPE_START, WIDTH_START) !== HEADER_CHUNK
  ) {
    return PortraitProblem.NotPng;
  }

  const width = wordAt(header, WIDTH_START);

  return width === 0 || width !== wordAt(header, HEIGHT_START) ? PortraitProblem.NotSquare : undefined;
}

/** A square PNG of at most `PORTRAIT_MAX_BYTES`, as base64 with no `data:` prefix; stored on the character document. */
export const CharacterPortrait = z
  .base64()
  .max(PORTRAIT_MAX_LENGTH)
  .refine((value) => portraitProblem(value) === undefined, { error: 'A portrait is a square PNG' })
  .brand<'CharacterPortrait'>();

export type CharacterPortrait = z.infer<typeof CharacterPortrait>;
