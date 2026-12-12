import { inject, InjectionToken } from '@angular/core';
import { PortraitFull, PortraitThumb } from '@pioneer/character/domain';

/** The pixels on a side of the full portrait. */
const FULL_SIDE = 256;

/** The pixels on a side of the thumbnail. */
const THUMB_SIDE = 64;

const WEBP_QUALITY = 0.8;
const BASE64_PREFIX = 'data:image/webp;base64,';

/** A picture chosen, as the two images the server stores. */
export interface PortraitImages {
  readonly full: PortraitFull;
  readonly thumb: PortraitThumb;
}

/** Why a file did not become a portrait: the browser could not read it as an image. */
export class UnreadableImageError extends Error {
  public override readonly name = 'UnreadableImageError';
}

/** Turns the bytes of a picture, as base64, into the portrait's two images. */
export type PortraitEncoder = (base64: string) => Promise<PortraitImages>;

function bytesOf(base64: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(base64), (char) => char.codePointAt(0) ?? 0);
}

/** `bitmap` cropped to a square around its centre and scaled to `side` pixels, as WebP in base64. */
function webpSquare(bitmap: ImageBitmap, side: number): string {
  const edge = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  const context = canvas.getContext('2d');

  if (context === null) {
    throw new UnreadableImageError('No canvas');
  }

  context.drawImage(bitmap, (bitmap.width - edge) / 2, (bitmap.height - edge) / 2, edge, edge, 0, 0, side, side);

  return canvas.toDataURL('image/webp', WEBP_QUALITY).slice(BASE64_PREFIX.length);
}

/** The picture the bytes hold, as the browser decodes it. */
async function decode(base64: string): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(new Blob([bytesOf(base64)]));
  } catch {
    throw new UnreadableImageError('Not an image');
  }
}

/** Reads any image the browser can decode, crops it square and encodes the sizes the server stores. */
async function encodeInBrowser(base64: string): Promise<PortraitImages> {
  const bitmap = await decode(base64);

  try {
    return {
      full: PortraitFull.parse(webpSquare(bitmap, FULL_SIDE)),
      thumb: PortraitThumb.parse(webpSquare(bitmap, THUMB_SIDE)),
    };
  } catch (error) {
    throw error instanceof UnreadableImageError ? error : new UnreadableImageError('Not encodable as WebP');
  } finally {
    bitmap.close();
  }
}

/** How a picture becomes a portrait; a test provides its own, since a test browser cannot decode a photo. */
export const PORTRAIT_ENCODER = new InjectionToken<PortraitEncoder>('PORTRAIT_ENCODER', {
  factory: (): PortraitEncoder => encodeInBrowser,
});

/** The encoder in force, for a component to call. */
export function injectPortraitEncoder(): PortraitEncoder {
  return inject(PORTRAIT_ENCODER);
}
