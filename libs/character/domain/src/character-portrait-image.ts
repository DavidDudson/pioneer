/* oxlint-disable pioneer/no-primitive-domain-types -- reads the first bytes of an image file as text and numbers, which are not domain values */
import * as z from 'zod';

/** The most bytes the full portrait takes: a 256 px square WebP. */
export const PORTRAIT_FULL_MAX_BYTES = 65_536;

/** The most bytes the thumbnail takes: a 64 px square WebP. */
export const PORTRAIT_THUMB_MAX_BYTES = 8192;

const BASE64_BYTES_PER_GROUP = 3;
const BASE64_CHARS_PER_GROUP = 4;

/** The longest base64 text a file of `bytes` encodes to. */
function base64LengthOf(bytes: number): number {
  return Math.ceil(bytes / BASE64_BYTES_PER_GROUP) * BASE64_CHARS_PER_GROUP;
}

/** Which of a character's two stored images is meant. */
export const PortraitVariant = {
  /** The portrait at the size the sheet shows it. */
  Full: 'full',
  /** The small copy lists show. */
  Thumb: 'thumb',
} as const;

export type PortraitVariant = (typeof PortraitVariant)[keyof typeof PortraitVariant];

/** Base64 characters that hold the twelve bytes of a WebP header: `RIFF`, the size, `WEBP`. */
const WEBP_HEADER_CHARS = 16;
const RIFF = 'RIFF';
const WEBP = 'WEBP';
const RIFF_END = 4;
const WEBP_START = 8;
const WEBP_END = 12;

/** Whether the base64 text starts like a WebP file. */
export function isWebp(base64: string): boolean {
  try {
    const header = atob(base64.slice(0, WEBP_HEADER_CHARS));

    return header.slice(0, RIFF_END) === RIFF && header.slice(WEBP_START, WEBP_END) === WEBP;
  } catch {
    return false;
  }
}

/** A WebP file as base64 with no `data:` prefix, no larger than `maxBytes`. */
function webpOfAtMost(maxBytes: number): z.ZodBase64 {
  return z.base64().max(base64LengthOf(maxBytes));
}

/** The full portrait: a WebP of at most `PORTRAIT_FULL_MAX_BYTES`, as base64. */
export const PortraitFull = webpOfAtMost(PORTRAIT_FULL_MAX_BYTES)
  .refine(isWebp, { error: 'A portrait is a WebP image' })
  .brand<'PortraitFull'>();

export type PortraitFull = z.infer<typeof PortraitFull>;

/** The thumbnail: a WebP of at most `PORTRAIT_THUMB_MAX_BYTES`, as base64. */
export const PortraitThumb = webpOfAtMost(PORTRAIT_THUMB_MAX_BYTES)
  .refine(isWebp, { error: 'A portrait thumbnail is a WebP image' })
  .brand<'PortraitThumb'>();

export type PortraitThumb = z.infer<typeof PortraitThumb>;

/** Both images of one portrait, as the upload sends them. */
export const SetPortraitBody = z.object({ full: PortraitFull, thumb: PortraitThumb });

export type SetPortraitBody = z.infer<typeof SetPortraitBody>;

/** What a portrait edit answers with: whether the character has a portrait now. */
export const PortraitState = z.object({ hasPortrait: z.boolean() });

export type PortraitState = z.infer<typeof PortraitState>;
