import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { DescriptionItem, DescriptionList, LocaleFormat } from '@pioneer/frontier';

import { lineWords, signedModifier } from './companion-card';
import type { CompanionCardCheck, CompanionCardSkill } from './companion-card';
import { CompanionRoll } from './companion-roll.component';

/** Message keys the skills render with, spelled out so the key check sees them. */
const CompanionSkillsMessage = {
  RollSkill: 'rules.companionCard.rollSkill',
} as const;

/** The skills a companion is trained in, each a button that asks to roll it. */
@Component({
  selector: 'pio-companion-skills',
  imports: [CompanionRoll, DescriptionItem, DescriptionList],
  templateUrl: './companion-skills.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanionSkills {
  public readonly skills = input.required<ReadonlyArray<CompanionCardSkill>>();
  /** A dead companion or one that is away cannot be rolled for. */
  public readonly disabled = input(false);
  /** A skill check is to be rolled. */
  public readonly checked = output<CompanionCardCheck>();

  readonly #format = inject(LocaleFormat);
  readonly #i18n = inject(TranslocoService);

  protected readonly signed = (value: number): string => signedModifier(this.#format, value);

  protected readonly roll = ({ name, modifier, lines }: CompanionCardSkill): void => {
    this.checked.emit({ name, modifier, sources: lineWords(this.#format, lines) });
  };

  protected readonly label = ({ name, modifier }: CompanionCardSkill): string =>
    this.#i18n.translate(CompanionSkillsMessage.RollSkill, { name, modifier: this.signed(modifier) });
}
