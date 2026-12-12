import type { CharacterPortraitService, CharacterService, PortraitImage } from '@pioneer/character/application';
import { CharacterId, CharacterPortraitContract, PortraitVariant } from '@pioneer/character/domain';
import { ContractRouter } from '@pioneer/shared/server';
import type { RequestAuthenticator } from '@pioneer/shared/server';
import * as z from 'zod';

const NOT_MODIFIED = 304;

/** A year: the URL carries the upload stamp, so a new portrait is a new URL and the old bytes never go stale. */
const IMMUTABLE = 'private, max-age=31536000, immutable';

const PortraitParams = z.object({ id: CharacterId, variant: z.enum([PortraitVariant.Full, PortraitVariant.Thumb]) });

/** The entity tag of an image: its time of upload, which changes with every new portrait. */
function etagOf({ updatedAt }: PortraitImage): string {
  return `"${updatedAt.epochMilliseconds}"`;
}

/**
 * HTTP adapter for a character's portrait. The edits are contract endpoints; the images are plain `GET`s of WebP
 * bytes so an `<img>` can load them, cached for a year, as the URL changes with the portrait, and answered `304` to a
 * revalidation. They are `private`: only the owner reads them.
 */
export function characterPortraitRoutes(
  service: CharacterPortraitService,
  characters: Pick<CharacterService, 'patchedSheet'>,
  auth: RequestAuthenticator,
): ContractRouter['app'] {
  const router = new ContractRouter('character-portrait-routes')
    .handleSignedIn(CharacterPortraitContract.setPortrait, auth, async ({ actor, params, body }) =>
      characters.patchedSheet(await service.set(actor, params.id, body)),
    )
    .handleSignedIn(CharacterPortraitContract.removePortrait, auth, async ({ actor, params, query }) =>
      characters.patchedSheet(await service.remove(actor, params.id, query)),
    );

  router.app.get('/characters/:id/portrait/:variant', async ({ params, request, set }) => {
    const actor = await auth.actingUser({ request, responseHeaders: set.headers });
    const { id, variant } = PortraitParams.parse(params);
    const image = await service.image(actor, id, variant);
    const etag = etagOf(image);
    const headers = { 'cache-control': IMMUTABLE, etag, 'content-type': 'image/webp' };

    if (request.headers.get('if-none-match') === etag) {
      return new Response(undefined, { status: NOT_MODIFIED, headers });
    }

    return new Response(image.bytes, { headers });
  });

  return router.app;
}
