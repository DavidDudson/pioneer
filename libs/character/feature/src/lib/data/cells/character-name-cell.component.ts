import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Character } from '@pioneer/character/domain';
import { Link } from '@pioneer/frontier';

/** The name property's cell in the character list: the name as a link to the character's sheet. */
@Component({
  selector: 'pio-character-name-cell',
  imports: [Link],
  templateUrl: './character-name-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterNameCell {
  public readonly entity = input.required<Pick<Character, 'id' | 'name'>>();
}
