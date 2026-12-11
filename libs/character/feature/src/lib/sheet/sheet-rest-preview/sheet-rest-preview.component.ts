import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  EnvironmentInjector,
  inject,
  input,
  output,
} from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AsyncButton, Button, ButtonVariant, List, ListItem, Stack, Text } from '@pioneer/frontier';

import { describeSaveError } from '../sheet-field';
import type { RestLine } from '../sheet-rest';

/**
 * What a chosen Rest action would do, with Confirm and Cancel. It takes focus as it opens or another action replaces it, and gives it back to
 * `opener` as it closes, once the buttons it hid from are enabled again.
 */
@Component({
  selector: 'pio-sheet-rest-preview',
  imports: [AsyncButton, Button, List, ListItem, Stack, Text, TranslocoPipe],
  templateUrl: './sheet-rest-preview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { tabindex: '-1' },
})
export class SheetRestPreview {
  readonly #i18n = inject(TranslocoService);

  /** The message key of the heading: what the action does. */
  public readonly title = input.required<string>();
  public readonly lines = input.required<ReadonlyArray<RestLine>>();
  public readonly confirm = input.required<() => Promise<void>>();
  public readonly disabled = input(false);
  public readonly opener = input<HTMLElement>();
  public readonly cancelled = output();

  protected readonly cancelVariant = ButtonVariant.Ghost;

  /** The server's reason (a conflict), else the sheet's own wording. */
  protected readonly describeError = (error: Error): string => {
    const { key, params } = describeSaveError(error);

    return this.#i18n.translate(key, params);
  };

  public constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    const injector = inject(EnvironmentInjector);
    effect(() => {
      this.title();
      afterNextRender(
        () => {
          host.nativeElement.focus();
        },
        { injector },
      );
    });

    inject(DestroyRef).onDestroy(() => {
      const opener = this.opener();
      afterNextRender(() => opener?.focus(), { injector });
    });
  }
}
