import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { EffectInstanceId, SELF } from '@pioneer/character/domain';
import type { ActiveEffect } from '@pioneer/character/domain';
import { LocaleFormat } from '@pioneer/frontier';
import { ContentId } from '@pioneer/rules/sdk';
import type { ContentKind } from '@pioneer/rules/sdk';
import { FormPicker } from '@pioneer/rules/ui';
import type { FormPickerOption, FormPreview } from '@pioneer/rules/ui';
import { newId } from '@pioneer/shared/kernel';

import { injectContentRegistry } from '../../data/content-registry-query';
import { EQUIPMENT_CONTENT_KINDS } from '../sheet-equipment';
import { describeSaveError } from '../sheet-field';
import { FORM_CAST_CONTENT_KINDS } from '../sheet-form-cast';
import type { FormCastChoice } from '../sheet-form-cast';
import { sheetFormPreview } from '../sheet-form-preview';
import { SheetSpender } from '../sheet-spender';
import { SheetState } from '../sheet-state';
import { sheetFormTempHp } from '../sheet-statistics';

/** What the preview reads: the content the engine derives the sheet from, and the spells and effects the cast offers, so a choice always resolves. */
const FORM_PICKER_CONTENT_KINDS: ReadonlyArray<ContentKind> = [...EQUIPMENT_CONTENT_KINDS, ...FORM_CAST_CONTENT_KINDS];

/**
 * The picker a battle form spell opens when it is cast from the sheet (#525): the forms its effects offer at the rank
 * cast, and for the one picked what it changes against the character's numbers. Confirming spends the cast and puts
 * the form on the character; cancelling spends nothing. Empty when no such spell is being cast.
 */
@Component({
  selector: 'pio-sheet-form-picker',
  imports: [FormPicker],
  templateUrl: './sheet-form-picker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetFormPicker {
  protected readonly spender = inject(SheetSpender);
  readonly #sheet = inject(SheetState);
  readonly #i18n = inject(TranslocoService);
  readonly #format = inject(LocaleFormat);
  protected readonly pending = this.spender.pendingForm;
  /** The spells and effects a cast offers are read only while one is open. */
  readonly #registry = injectContentRegistry(FORM_PICKER_CONTENT_KINDS, () => this.pending() !== undefined);

  /** The value of the form picked, among the options. */
  protected readonly picked = signal<string | undefined>(undefined);

  public constructor() {
    // Another cast opened in the picker leaves nothing picked: the form picked for the last one is not among its choices.
    effect(() => {
      this.pending();
      this.picked.set(undefined);
    });
  }

  protected readonly options = computed((): ReadonlyArray<FormPickerOption> =>
    (this.pending()?.choices ?? []).map(({ value, label }) => ({ value, label })),
  );

  readonly #choice = computed((): FormCastChoice | undefined =>
    this.pending()?.choices.find(({ value }) => value === this.picked()),
  );

  /** The instance the picked form is previewed as and applied as, new for each form picked and kept across refetches of the character. */
  readonly #instance = computed((): EffectInstanceId => {
    this.#choice();

    return EffectInstanceId.parse(newId());
  });

  /** The effect the picked form would put on the character, as the sheet would apply it. */
  readonly #candidate = computed((): ActiveEffect | undefined => {
    const choice = this.#choice();
    const pending = this.pending();

    if (choice === undefined || pending === undefined) {
      return undefined;
    }

    const base: ActiveEffect = { id: this.#instance(), effect: ContentId.parse(choice.effect), source: SELF };
    const ranked: ActiveEffect = pending.rank === undefined ? base : { ...base, rank: pending.rank };

    return choice.form === undefined ? ranked : { ...ranked, form: choice.form };
  });

  /** What the picked form changes; undefined until one is picked, or while the content loads. */
  protected readonly preview = computed((): FormPreview | undefined => {
    const registry = this.#registry.data();
    const character = this.#sheet.character();
    const candidate = this.#candidate();

    return registry === undefined || character === undefined || candidate === undefined
      ? undefined
      : sheetFormPreview({
          registry,
          character,
          candidate,
          translate: (key, params) => this.#i18n.translate(key, params),
          format: this.#format,
        });
  });

  /** Spends the cast and puts the picked form on the character. */
  protected readonly confirm = async (): Promise<void> => {
    const choice = this.#choice();
    const registry = this.#registry.data();
    const character = this.#sheet.character();
    const candidate = this.#candidate();

    if (choice === undefined || registry === undefined || character === undefined || candidate === undefined) {
      return;
    }

    await this.spender.castForm(choice, sheetFormTempHp(registry, character, candidate), candidate.id);
    this.picked.set(undefined);
  };

  protected readonly cancel = (): void => {
    this.picked.set(undefined);
    this.spender.cancelForm();
  };

  /** The server's reason (a conflict or a refusal), else the sheet's own wording. */
  protected readonly describeError = (error: Error): string => {
    const { key, params } = describeSaveError(error);

    return this.#i18n.translate(key, params);
  };
}
