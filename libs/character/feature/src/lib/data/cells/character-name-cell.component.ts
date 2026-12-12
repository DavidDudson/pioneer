import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { portraitPath, PortraitVariant } from '@pioneer/character/domain';
import type { Character } from '@pioneer/character/domain';
import { Avatar, Link, Size, Stack } from '@pioneer/frontier';
import { API_BASE_URL } from '@pioneer/shared/web';

/**
 * The name property's cell in the character list: the name as a link to the character's sheet, after a small
 * avatar. The avatar loads the thumbnail (64 px) of a character that has a portrait, never the full image, and
 * shows the initials of one that has none.
 */
@Component({
  selector: 'pio-character-name-cell',
  imports: [Avatar, Link, Stack],
  templateUrl: './character-name-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterNameCell {
  readonly #apiBase = inject(API_BASE_URL);

  public readonly entity = input.required<Pick<Character, 'id' | 'name' | 'document'>>();

  protected readonly size = Size.Sm;

  /** The thumbnail's address, or undefined while there is no portrait. */
  protected readonly thumb = computed((): string | undefined => {
    const { id, document } = this.entity();

    return document.portrait === undefined
      ? undefined
      : `${this.#apiBase}${portraitPath(id, PortraitVariant.Thumb, document.portrait)}`;
  });
}
