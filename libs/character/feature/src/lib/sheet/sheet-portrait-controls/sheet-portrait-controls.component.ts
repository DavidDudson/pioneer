import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { CharacterPatchField, CharacterPortrait, PortraitProblem, portraitProblem } from '@pioneer/character/domain';
import { Alert, Button, ButtonVariant, FileButton, FileReadAs, Stack } from '@pioneer/frontier';

import { SheetState } from '../sheet-state';

/** The message each reason a file is not a portrait is told with, spelled out so the key check sees it. */
const PORTRAIT_PROBLEM_MESSAGES = {
  [PortraitProblem.NotPng]: 'character.sheet.portrait.notPng',
  [PortraitProblem.NotSquare]: 'character.sheet.portrait.notSquare',
  [PortraitProblem.TooLarge]: 'character.sheet.portrait.tooLarge',
} as const satisfies Readonly<Record<PortraitProblem, string>>;

/** The buttons under the character's portrait: upload a square PNG, or remove it, and why a file was not taken. */
@Component({
  selector: 'pio-sheet-portrait-controls',
  imports: [Alert, Button, FileButton, Stack, TranslocoPipe],
  templateUrl: './sheet-portrait-controls.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetPortraitControls {
  readonly #sheet = inject(SheetState);

  protected readonly base64 = FileReadAs.Base64;
  protected readonly ghost = ButtonVariant.Ghost;
  /** Why the last file chosen was not taken as the portrait; undefined once one is, or none was chosen. */
  protected readonly problem = signal<PortraitProblem | undefined>(undefined);
  protected readonly problemMessage = computed(() => {
    const problem = this.problem();

    return problem === undefined ? undefined : PORTRAIT_PROBLEM_MESSAGES[problem];
  });
  protected readonly hasPortrait = computed(() => this.#sheet.character()?.document.portrait !== undefined);

  /** Takes the file chosen, as base64, as the portrait when it is a square PNG within the size cap; says why when not. */
  protected async upload(base64: string): Promise<void> {
    const problem = portraitProblem(base64);
    this.problem.set(problem);

    if (problem === undefined) {
      await this.#savePortrait(CharacterPortrait.parse(base64));
    }
  }

  /** Back to the empty circle. */
  protected async remove(): Promise<void> {
    this.problem.set(undefined);
    await this.#savePortrait(undefined);
  }

  async #savePortrait(value: CharacterPortrait | undefined): Promise<void> {
    try {
      await this.#sheet.store.patch({ field: CharacterPatchField.SetPortrait, value });
    } catch {
      // The header's save status says the edit failed and offers to retry it.
    }
  }
}
