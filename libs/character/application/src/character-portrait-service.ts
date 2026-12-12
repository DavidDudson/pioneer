import { PortraitVariant } from '@pioneer/character/domain';
import type { CharacterId, PortraitState, SetPortraitBody } from '@pioneer/character/domain';
import { NotFoundError } from '@pioneer/shared/kernel';
import type { Clock, Temporal, UserId } from '@pioneer/shared/kernel';

import { mayAccessCharacter } from './character-policy';
import type { CharacterPortraitRepository } from './character-portrait-repository';
import type { CharacterRepository } from './character-repository';

/** One stored image, ready to send. */
export interface PortraitImage {
  readonly bytes: Uint8Array;
  readonly updatedAt: Temporal.Instant;
}

/** The bytes a base64 text holds. */
function bytesOf(base64: string): Uint8Array {
  return Uint8Array.from(atob(base64), (char) => char.codePointAt(0) ?? 0);
}

/**
 * A character's portrait, stored apart from its document as a full image and a thumbnail. Only the owner reads or edits
 * it; anyone else gets the same 404 as for a missing character.
 */
export class CharacterPortraitService {
  readonly #characters: CharacterRepository;
  readonly #portraits: CharacterPortraitRepository;
  readonly #clock: Clock;

  public constructor(characters: CharacterRepository, portraits: CharacterPortraitRepository, clock: Clock) {
    this.#characters = characters;
    this.#portraits = portraits;
    this.#clock = clock;
  }

  /** The character's image at the size asked for; 404 when it has no portrait. */
  public async image(actor: UserId, id: CharacterId, variant: PortraitVariant): Promise<PortraitImage> {
    await this.#assertAccess(actor, id);
    const stored = await this.#portraits.read(id);

    if (stored === undefined) {
      throw new NotFoundError('Portrait', id);
    }

    return { bytes: variant === PortraitVariant.Full ? stored.full : stored.thumb, updatedAt: stored.updatedAt };
  }

  public async set(actor: UserId, id: CharacterId, { full, thumb }: SetPortraitBody): Promise<PortraitState> {
    await this.#assertAccess(actor, id);
    await this.#portraits.save(id, { full: bytesOf(full), thumb: bytesOf(thumb), updatedAt: this.#clock.now() });

    return { hasPortrait: true };
  }

  public async remove(actor: UserId, id: CharacterId): Promise<PortraitState> {
    await this.#assertAccess(actor, id);
    await this.#portraits.remove(id);

    return { hasPortrait: false };
  }

  async #assertAccess(actor: UserId, id: CharacterId): Promise<void> {
    const ownerId = await this.#characters.findOwner(id);

    if (ownerId === undefined || !mayAccessCharacter(actor, { ownerId })) {
      throw new NotFoundError('Character', id);
    }
  }
}
