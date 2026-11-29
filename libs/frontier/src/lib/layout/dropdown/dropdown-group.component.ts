import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { uniqueId } from '../../ids';
import { TextVariant } from '../../text/text.variants';
import { Text } from '../../text/text/text.component';
import { Stack } from '../stack/stack.component';

/**
 * A named group of options inside an `fr-dropdown` panel: a caption over the projected items. With no `label` it is a
 * plain run of items, for the group a menu leads with. A caller leaves out a group that has no items, so a caption
 * never sits over nothing.
 *
 * ```html
 * <fr-dropdown-group [label]="environmentsLabel"> … </fr-dropdown-group>
 * ```
 */
@Component({
  selector: 'fr-dropdown-group',
  imports: [Stack, Text],
  templateUrl: './dropdown-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block', '[attr.role]': 'role()', '[attr.aria-labelledby]': 'captionId()' },
})
export class DropdownGroup {
  /** Names the group, already translated; the caption shows it. */
  public readonly label = input<string | undefined>(undefined);

  protected readonly captionVariant = TextVariant.Caption;
  protected readonly id = uniqueId('fr-dropdown-group');
  protected readonly captionId = computed(() => (this.label() === undefined ? undefined : this.id));
  protected readonly role = computed(() => (this.label() === undefined ? undefined : 'group'));
}
