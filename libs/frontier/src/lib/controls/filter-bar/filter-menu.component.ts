import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { cva } from 'class-variance-authority';

import { Button, ButtonVariant } from '../../actions/button/button.component';
import { RovingFocusItem } from '../../focus/roving-focus-item.directive';
import { RovingFocus } from '../../focus/roving-focus.directive';
import { Text } from '../../text/text/text.component';
import { Size, Tone } from '../../tokens';
import { SearchInput } from '../search-input/search-input.component';
import type { FilterField } from './filter-bar.types';

const menuClasses = cva('flex flex-col gap-xs')();
const groupClasses = cva('flex flex-col gap-2xs')();

/** The fields listed under one heading; the heading is absent for the fields that name no group. */
interface MenuGroup {
  readonly label: string | undefined;
  readonly fields: ReadonlyArray<FilterField>;
}

/**
 * The property list of *Add filter*: a search box over the fields, grouped under their `group` heading (fields with
 * none come first, the groups in the order they appear). Arrow keys move through the fields. It holds no popover of its
 * own: `fr-filter-bar` hosts it in an `fr-dropdown`, and the phone drawer shows it in place. Part of `fr-filter-bar`.
 */
@Component({
  selector: 'fr-filter-menu',
  imports: [Button, RovingFocus, RovingFocusItem, SearchInput, Text, TranslocoPipe],
  templateUrl: './filter-menu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class FilterMenu {
  public readonly fields = input.required<ReadonlyArray<FilterField>>();
  /** The id of the field chosen. */
  public readonly picked = output<string>();

  protected readonly menuClasses = menuClasses;
  protected readonly groupClasses = groupClasses;
  protected readonly ButtonVariant = ButtonVariant;
  protected readonly Size = Size;
  protected readonly Tone = Tone;

  protected readonly query = signal('');
  protected readonly groups = computed<ReadonlyArray<MenuGroup>>(() => {
    const needle = this.query().trim().toLowerCase();
    const matching = this.fields().filter((field) => field.label.toLowerCase().includes(needle));
    const named = [...new Set(matching.flatMap((field) => (field.group === undefined ? [] : [field.group])))];
    const labels = matching.some((field) => field.group === undefined) ? [undefined, ...named] : named;

    return labels.map((label) => ({ label, fields: matching.filter((field) => field.group === label) }));
  });
  protected readonly empty = computed(() => this.groups().length === 0);
}
