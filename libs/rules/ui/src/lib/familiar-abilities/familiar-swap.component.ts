import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  Alert,
  AsyncIndicator,
  Button,
  Heading,
  HeadingLevel,
  injectAsyncAction,
  Stack,
  Text,
} from '@pioneer/frontier';

import { NAME_PROPERTY } from '../properties/common-properties';
import { TablePicker } from '../table-picker/table-picker.component';
import type { FamiliarSwapView, SaveFamiliarSwap, SwapFamiliarAbility } from './familiar-swap';

/** Message keys the swap renders with, spelled out so the key check sees them. */
const SwapMessage = {
  Heading: 'rules.familiar.swap.heading',
  Hint: 'rules.familiar.swap.hint',
  Change: 'rules.familiar.swap.change',
  Label: 'rules.familiar.swap.label',
  Spent: 'rules.familiar.swap.spent',
} as const;

const PROPERTIES = [NAME_PROPERTY];
const COLUMNS = [NAME_PROPERTY.id];

/**
 * Versatile Form: once a day the master spends 10 minutes to change one of the familiar's abilities. Each ability it can
 * change has a Change button that opens a table of what could take its place, in place, focused on its search box.
 * Picking one runs `swap`: the picker waits while it saves and shows a failure beside it; once saved it closes and
 * `swapped` fires. Once the day's change is used it says so instead. Nothing while there is nothing to change.
 *
 * Presentational (ADR-0028): it takes the views and a function that makes the swap.
 *
 * ```html
 * <pio-familiar-swap [swaps]="swaps()" [spent]="spent()" [swap]="swap" />
 * ```
 */
@Component({
  selector: 'pio-familiar-swap',
  imports: [Alert, AsyncIndicator, Button, Heading, Stack, TablePicker, Text, TranslocoPipe],
  templateUrl: './familiar-swap.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FamiliarSwap {
  public readonly swaps = input.required<ReadonlyArray<FamiliarSwapView>>();
  /** The day's change is used already. */
  public readonly spent = input(false);
  public readonly swap = input.required<SwapFamiliarAbility>();
  /** The level of the heading. */
  public readonly headingLevel = input<HeadingLevel>(HeadingLevel.Four);
  public readonly swapped = output();

  protected readonly Message = SwapMessage;
  protected readonly properties = PROPERTIES;
  protected readonly columns = COLUMNS;
  /** The slot whose table is open. */
  protected readonly changing = signal<string | undefined>(undefined);

  protected readonly saving = injectAsyncAction(
    (): SaveFamiliarSwap =>
      async ({ slot, selection }) => {
        try {
          await this.swap()(slot, selection);
        } catch (error) {
          this.changing.set(undefined);
          throw error;
        }
      },
    {
      onSuccess: () => {
        this.changing.set(undefined);
        this.swapped.emit();
      },
    },
  );

  protected start(slot: string): void {
    this.saving.reset();
    this.changing.set(slot);
  }

  protected pick(slot: string, selection: string | undefined): void {
    if (selection !== undefined && selection !== '') {
      this.saving.run({ slot, selection });
    }
  }

  protected cancel(): void {
    if (!this.saving.isPending()) {
      this.changing.set(undefined);
    }
  }
}
