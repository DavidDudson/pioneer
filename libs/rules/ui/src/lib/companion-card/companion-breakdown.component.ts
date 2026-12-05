import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { DescriptionItem, DescriptionList, LocaleFormat, Text } from '@pioneer/frontier';

import { signedModifier } from './companion-card';
import type { CompanionCardLine } from './companion-card';

/**
 * What a companion's number is made of: one line per source, named and signed, in the order they add up. Read-only
 * and presentational (ADR-0028); the caller words each line.
 *
 * ```html
 * <pio-companion-breakdown [lines]="lines" />
 * ```
 */
@Component({
  selector: 'pio-companion-breakdown',
  imports: [DescriptionItem, DescriptionList, Text],
  templateUrl: './companion-breakdown.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanionBreakdown {
  public readonly lines = input.required<ReadonlyArray<CompanionCardLine>>();

  readonly #format = inject(LocaleFormat);

  protected readonly signed = (value: number): string => signedModifier(this.#format, value);
}
