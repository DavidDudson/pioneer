import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Alert, Button, ButtonVariant, FileButton, FileReadAs, Stack } from '@pioneer/frontier';

import { SheetState } from '../sheet-state';
import { PORTRAIT_ENCODER, UnreadableImageError } from './portrait-encoder';

/** Why a picture was not taken as the portrait. */
const PortraitUploadProblem = {
  /** The browser could not read the file as an image. */
  Unreadable: 'unreadable',
  /** The images were made but the server did not store them. */
  Failed: 'failed',
} as const;

type PortraitUploadProblem = (typeof PortraitUploadProblem)[keyof typeof PortraitUploadProblem];

/** The message each reason is told with, spelled out so the key check sees it. */
const PORTRAIT_PROBLEM_MESSAGES = {
  [PortraitUploadProblem.Unreadable]: 'character.sheet.portrait.unreadable',
  [PortraitUploadProblem.Failed]: 'character.sheet.portrait.failed',
} as const satisfies Readonly<Record<PortraitUploadProblem, string>>;

/** The buttons under the character's portrait: upload a picture, which is cropped square and shrunk, or remove it. */
@Component({
  selector: 'pio-sheet-portrait-controls',
  imports: [Alert, Button, FileButton, Stack, TranslocoPipe],
  templateUrl: './sheet-portrait-controls.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetPortraitControls {
  readonly #sheet = inject(SheetState);
  readonly #encode = inject(PORTRAIT_ENCODER);

  protected readonly base64 = FileReadAs.Base64;
  protected readonly ghost = ButtonVariant.Ghost;
  /** Why the last picture chosen was not taken; undefined once one is, or none was chosen. */
  protected readonly problem = signal<PortraitUploadProblem | undefined>(undefined);
  protected readonly problemMessage = computed(() => {
    const problem = this.problem();

    return problem === undefined ? undefined : PORTRAIT_PROBLEM_MESSAGES[problem];
  });
  protected readonly hasPortrait = computed(() => this.#sheet.character()?.document.portrait !== undefined);

  /** Crops the picture chosen to a square, shrinks it to the two sizes and stores them; says why when it cannot. */
  protected async upload(base64: string): Promise<void> {
    this.problem.set(undefined);

    try {
      await this.#sheet.store.setPortrait(await this.#encode(base64));
    } catch (error) {
      this.problem.set(
        error instanceof UnreadableImageError ? PortraitUploadProblem.Unreadable : PortraitUploadProblem.Failed,
      );
    }
  }

  /** Back to the empty circle. */
  protected async remove(): Promise<void> {
    this.problem.set(undefined);

    try {
      await this.#sheet.store.removePortrait();
    } catch {
      this.problem.set(PortraitUploadProblem.Failed);
    }
  }
}
