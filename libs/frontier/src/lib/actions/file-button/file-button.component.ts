import { booleanAttribute, ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { ValueOf } from '@pioneer/shared/kernel';

import { Size } from '../../tokens';
import { Button, ButtonVariant } from '../button/button.component';

/** What the button gives back of the file chosen. */
export const FileReadAs = {
  /** The file's text. */
  Text: 'text',
  /** The file's bytes as base64, with no `data:` prefix: for an image. */
  Base64: 'base64',
} as const;

export type FileReadAs = ValueOf<typeof FileReadAs>;

const BASE64_CHUNK = 32_768;

/** The bytes of a file as base64, built in chunks so a large file does not overflow the call's arguments. */
function base64Of(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';

  for (let start = 0; start < bytes.length; start += BASE64_CHUNK) {
    binary += String.fromCodePoint(...bytes.subarray(start, start + BASE64_CHUNK));
  }

  return btoa(binary);
}

/**
 * A button that opens the device's file picker and gives back the text of the file chosen, or its bytes as base64 with
 * `readAs`. Reading happens in the browser; nothing is sent anywhere. Choosing the same file again emits again.
 *
 * ```html
 * <fr-file-button accept=".json" (chosen)="load($event)">Choose a file</fr-file-button>
 * ```
 */
@Component({
  selector: 'fr-file-button',
  imports: [Button],
  templateUrl: './file-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class FileButton {
  public readonly variant = input<ButtonVariant>(ButtonVariant.Secondary);
  public readonly size = input<Size>(Size.Md);
  public readonly disabled = input(false, { transform: booleanAttribute });
  /** File types the picker offers, as the native `accept` attribute (`.json`, `application/json`). */
  public readonly accept = input('');
  /** What `chosen` carries: the file's text (the default) or its bytes as base64. */
  public readonly readAs = input<FileReadAs>(FileReadAs.Text);
  /** The text of the file the user chose, or its base64 bytes under `readAs`. */
  public readonly chosen = output<string>();

  protected async read(picker: HTMLInputElement): Promise<void> {
    const [file] = picker.files ?? [];

    if (file !== undefined) {
      this.chosen.emit(this.readAs() === FileReadAs.Base64 ? base64Of(await file.arrayBuffer()) : await file.text());
    }

    picker.value = '';
  }
}
