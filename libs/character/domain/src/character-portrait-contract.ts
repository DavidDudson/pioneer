import { Endpoint, HttpMethod, NoBody, NoQuery } from '@pioneer/shared/kernel';
import * as z from 'zod';

import { CharacterId } from './character-fields';
import { PortraitState, SetPortraitBody } from './character-portrait-image';

const ById = z.object({ id: CharacterId });

/**
 * The endpoints that edit a character's portrait. Both are owner only: anyone else gets a 404. The images are read back
 * as plain WebP files from `/characters/:id/portrait/:variant`, so an `<img>` can load them.
 */
export const CharacterPortraitContract = {
  /** Stores the character's portrait, replacing any earlier one. */
  setPortrait: new Endpoint({
    method: HttpMethod.Put,
    path: '/characters/:id/portrait',
    params: ById,
    query: NoQuery,
    body: SetPortraitBody,
    response: PortraitState,
  }),
  /** Removes the character's portrait. Removing none is harmless. */
  removePortrait: new Endpoint({
    method: HttpMethod.Delete,
    path: '/characters/:id/portrait',
    params: ById,
    query: NoQuery,
    body: NoBody,
    response: PortraitState,
  }),
};
