import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

import { CharacterFilterOptions } from '../character-filter-options';

/** A class property's cell: the name of the class its id picks, its id while the content loads, empty while unpicked, a note when no loaded content has it. */
@Component({
  selector: 'pio-character-class-cell',
  imports: [TranslocoPipe],
  templateUrl: './character-class-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CharacterClassCell {
  public readonly value = input.required<string>();

  protected readonly options = inject(CharacterFilterOptions);

  protected readonly name = computed(() => this.options.className(this.value()));
}
