import { ChangeDetectionStrategy, Component, inject, input, output, viewChild } from '@angular/core';
import type { ElementRef } from '@angular/core';
import { submit } from '@angular/forms/signals';
import type { FieldTree } from '@angular/forms/signals';
import { TranslocoService } from '@jsverse/transloco';
import { injectHotkey } from '@tanstack/angular-hotkeys';
import type { InjectHotkeyOptions } from '@tanstack/angular-hotkeys';
import { cva } from 'class-variance-authority';

import { injectAsyncAction } from '../../async/async-action';
import type { AsyncAction } from '../../async/async-action';
import { SubmitFailureError } from './submit-failure-error';

const formClasses = cva('block')();

/**
 * A form whose submit calls the server. Validates through signal forms
 * (`submit()` marks every field touched and only runs the action when valid),
 * then runs `action` with the model's value as a TanStack mutation.
 * `fr-async-button type="submit"` inside shows the submission: a turning border while
 * pending, a green flash on success, the failure inline. Mod+Enter submits from
 * anywhere in the form, unless its submit button is disabled.
 *
 * ```html
 * <fr-async-form [form]="form" [action]="create">
 *   <fr-field>
 *     <fr-label>Name</fr-label>
 *     <fr-text-input [formField]="form.name" />
 *   </fr-field>
 *   <fr-async-button type="submit" variant="primary">Create</fr-async-button>
 * </fr-async-form>
 * ```
 */
@Component({
  selector: 'fr-async-form',
  templateUrl: './async-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
})
export class AsyncForm<TModel, TResult = void> {
  readonly #i18n = inject(TranslocoService);
  public readonly form = input.required<FieldTree<TModel>>();
  public readonly action = input.required<(value: TModel) => Promise<TResult>>();
  /** Defaults to a generic "Could not save" in the viewer's locale. */
  public readonly describeError = input<((error: Error) => string) | undefined>(undefined);
  public readonly succeeded = output();

  /** The submission's state, for the submit button and anything else in the form. */
  public readonly submission: AsyncAction<void> = injectAsyncAction(() => async () => this.#submit(), {
    // An invalid form never ran the action: back to idle, no tick.
    accept: (submitted) => submitted,
    describeError: (error) =>
      this.describeError()?.(error instanceof SubmitFailureError ? error.failure : error) ??
      this.#i18n.translate('frontier.async.saveFailed'),
    onSuccess: () => {
      this.succeeded.emit();
    },
  });

  protected readonly classes = formClasses;
  protected readonly element = viewChild<ElementRef<HTMLFormElement>>('element');

  public constructor() {
    injectHotkey(
      'Mod+Enter',
      () => {
        this.#submitByKeyboard();
      },
      (): InjectHotkeyOptions => {
        const target = this.element()?.nativeElement;

        return target === undefined ? { enabled: false } : { target, ignoreInputs: false };
      },
    );
  }

  /**
   * Mod+Enter submits as Enter would, through the form's submit button: nothing while that button is
   * disabled, since `requestSubmit()` alone would skip its disabled state.
   */
  #submitByKeyboard(): void {
    const element = this.element()?.nativeElement;
    const submitter = element?.querySelector<HTMLButtonElement>('button[type="submit"]') ?? undefined;

    if (submitter?.disabled === true) {
      return;
    }

    element?.requestSubmit(submitter);
  }

  protected onSubmit(event: SubmitEvent): void {
    event.preventDefault();
    this.submission.run();
  }

  /** Resolves whether the form was valid and submitted; rejects with the action's failure. */
  async #submit(): Promise<boolean> {
    const failures: Array<SubmitFailureError> = [];

    const submitted = await submit(this.form(), async (field) => {
      try {
        await this.action()(field().value());
      } catch (error: unknown) {
        failures.push(new SubmitFailureError(error));
      }

      return undefined;
    });

    const [failure] = failures;

    if (failure !== undefined) {
      throw failure;
    }

    return submitted;
  }
}
