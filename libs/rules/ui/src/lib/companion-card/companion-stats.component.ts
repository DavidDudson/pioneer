import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { DescriptionItem, DescriptionList, Distance, LocaleFormat, Meter, Stack, Text } from '@pioneer/frontier';

import { CompanionCardMovement, signedModifier } from './companion-card';
import type { CompanionCardView } from './companion-card';
import { CompanionNumber } from './companion-number.component';

/** Message keys the numbers render with, spelled out so the key check sees them. */
const CompanionStatsMessage = {
  HitPoints: 'rules.companionCard.hitPoints',
  MaxHitPoints: 'rules.companionCard.maxHitPoints',
  Temp: 'rules.companionCard.temp',
  ArmorClass: 'rules.companionCard.armorClass',
  Fortitude: 'rules.companionCard.fortitude',
  Reflex: 'rules.companionCard.reflex',
  Will: 'rules.companionCard.will',
  Perception: 'rules.companionCard.perception',
  Senses: 'rules.companionCard.senses',
} as const;

const MOVEMENT_MESSAGES = {
  [CompanionCardMovement.Land]: 'rules.companionCard.movement.land',
  [CompanionCardMovement.Burrow]: 'rules.companionCard.movement.burrow',
  [CompanionCardMovement.Climb]: 'rules.companionCard.movement.climb',
  [CompanionCardMovement.Fly]: 'rules.companionCard.movement.fly',
  [CompanionCardMovement.Swim]: 'rules.companionCard.movement.swim',
} as const satisfies Record<CompanionCardMovement, string>;

/** The creature's numbers on a companion card: Hit Points, defences, skills, Speeds and senses. */
@Component({
  selector: 'pio-companion-stats',
  imports: [CompanionNumber, DescriptionItem, DescriptionList, Distance, Meter, Stack, Text, TranslocoPipe],
  templateUrl: './companion-stats.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanionStats {
  public readonly companion = input.required<CompanionCardView>();

  readonly #format = inject(LocaleFormat);

  protected readonly Message = CompanionStatsMessage;
  protected readonly movementMessages = MOVEMENT_MESSAGES;

  protected readonly signed = (value: number): string => signedModifier(this.#format, value);
}
