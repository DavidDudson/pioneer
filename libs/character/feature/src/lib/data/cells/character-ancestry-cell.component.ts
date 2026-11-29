import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { AncestryOptions } from '../ancestry-options';

/** An ancestry property's cell: the name of the ancestry its id picks, its id while the content loads. */
@Component({
  selector: 'pio-character-ancestry-cell',
  templateUrl: './character-ancestry-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterAncestryCell {
  public readonly value = input.required<string>();

  protected readonly ancestries = inject(AncestryOptions);
}
