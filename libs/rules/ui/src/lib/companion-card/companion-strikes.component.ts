import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { Button, LocaleFormat, Size, Stack, Text } from '@pioneer/frontier';

import { TraitChip } from '../trait-chip/trait-chip.component';
import { lineWords, signedModifier } from './companion-card';
import type { CompanionCardCheck, CompanionCardDamage, CompanionCardStrike } from './companion-card';
import { CompanionRoll } from './companion-roll.component';

/** Message keys the strikes render with, spelled out so the key check sees them. */
const CompanionStrikesMessage = {
  RollAttack: 'rules.companionCard.rollAttack',
  RollDamage: 'rules.companionCard.rollDamage',
  RollDamageLabel: 'rules.companionCard.rollDamageLabel',
} as const;

/** The unarmed attacks of a companion: each with its attack modifier and damage, and buttons that ask to roll them. */
@Component({
  selector: 'pio-companion-strikes',
  imports: [Button, CompanionRoll, Stack, Text, TraitChip, TranslocoPipe],
  templateUrl: './companion-strikes.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanionStrikes {
  public readonly strikes = input.required<ReadonlyArray<CompanionCardStrike>>();
  /** A dead companion or one that is away cannot attack. */
  public readonly disabled = input(false);
  /** An attack roll is to be rolled. */
  public readonly checked = output<CompanionCardCheck>();
  /** A damage roll is to be rolled. */
  public readonly damaged = output<CompanionCardDamage>();

  readonly #format = inject(LocaleFormat);
  readonly #i18n = inject(TranslocoService);

  protected readonly Message = CompanionStrikesMessage;
  protected readonly small = Size.Sm;

  protected readonly signed = (value: number): string => signedModifier(this.#format, value);

  protected readonly attackLabel = ({ name, attack }: CompanionCardStrike): string =>
    this.#i18n.translate(CompanionStrikesMessage.RollAttack, { name, modifier: this.signed(attack) });

  protected readonly damageLabel = ({ name }: CompanionCardStrike): string =>
    this.#i18n.translate(CompanionStrikesMessage.RollDamageLabel, { name });

  protected readonly rollAttack = ({ name, attack, attackLines }: CompanionCardStrike): void => {
    this.checked.emit({ name, modifier: attack, sources: lineWords(this.#format, attackLines) });
  };

  protected readonly rollDamage = ({ name, expression, damageLines }: CompanionCardStrike): void => {
    if (expression !== undefined) {
      this.damaged.emit({ name, expression, sources: lineWords(this.#format, damageLines) });
    }
  };
}
