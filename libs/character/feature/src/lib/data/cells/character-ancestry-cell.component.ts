import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Skeleton } from '@pioneer/frontier';

import { AncestryOptions } from '../ancestry-options';

/** An ancestry property's cell: the name of the ancestry its id picks, a skeleton while the content loads, a note when no loaded content has it. */
@Component({
  selector: 'pio-character-ancestry-cell',
  imports: [Skeleton, TranslocoPipe],
  templateUrl: './character-ancestry-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterAncestryCell {
  public readonly value = input.required<string>();

  protected readonly ancestries = inject(AncestryOptions);
}
