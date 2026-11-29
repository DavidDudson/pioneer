import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { Button } from '../actions/button/button.component';
import { NumberInput } from '../controls/number-input/number-input.component';
import { TextInput } from '../controls/text-input/text-input.component';
import { ToggleButton } from '../controls/toggle-button/toggle-button.component';
import type { InlineEdit } from '../inline-edit/inline-edit';
import { InlineEditor } from '../inline-edit/inline-editor.directive';
import { InlineField } from '../inline-edit/inline-field/inline-field.component';
import { Stack } from '../layout/stack/stack.component';

/**
 * An `fr-inline-field` labelled "Name" around an `fr-text-input` that `frInlineEditor` wires to `edit`; `leading` puts
 * a button ahead of the input in a frame, the input marked `data-autofocus`. `numberEdit` swaps it for a "Level"
 * `fr-number-input`, and `toggleEdit` for an "Active" `fr-toggle-button`.
 */
@Component({
  selector: 'fr-inline-field-host',
  imports: [Button, InlineEditor, InlineField, NumberInput, Stack, TextInput, ToggleButton],
  templateUrl: './inline-field-host.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InlineFieldHost {
  public readonly edit = input<InlineEdit<string>>();
  public readonly numberEdit = input<InlineEdit<number>>();
  public readonly toggleEdit = input<InlineEdit<boolean>>();
  public readonly notice = input<string | undefined>(undefined);
  public readonly leading = input(false);
  protected readonly nameLabel = 'Name';
  protected readonly levelLabel = 'Level';
  protected readonly filterLabel = 'Filter';
  protected readonly activeLabel = 'Active';
}
