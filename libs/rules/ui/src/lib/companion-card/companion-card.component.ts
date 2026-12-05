import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Badge, BadgeTone, Heading, HeadingLevel, Stack, Text } from '@pioneer/frontier';
import { Size } from '@pioneer/rules/sdk';

import { TraitChip } from '../trait-chip/trait-chip.component';
import { CompanionCardStatus, CompanionCardTier } from './companion-card';
import type { CompanionCardCheck, CompanionCardDamage, CompanionCardView } from './companion-card';
import { CompanionRules } from './companion-rules.component';
import { CompanionSkills } from './companion-skills.component';
import { CompanionStats } from './companion-stats.component';
import { CompanionStrikes } from './companion-strikes.component';

/** Message keys the card renders with, spelled out so the key check sees them. */
const CompanionCardMessage = {
  Mounted: 'rules.companionCard.mounted',
  AwayNote: 'rules.companionCard.awayNote',
  DeadNote: 'rules.companionCard.deadNote',
} as const;

const STATUS_MESSAGES = {
  [CompanionCardStatus.Active]: 'rules.companionCard.status.active',
  [CompanionCardStatus.Away]: 'rules.companionCard.status.away',
  [CompanionCardStatus.Dead]: 'rules.companionCard.status.dead',
} as const satisfies Record<CompanionCardStatus, string>;

const STATUS_TONES = {
  [CompanionCardStatus.Active]: BadgeTone.Success,
  [CompanionCardStatus.Away]: BadgeTone.Neutral,
  [CompanionCardStatus.Dead]: BadgeTone.Danger,
} as const satisfies Record<CompanionCardStatus, BadgeTone>;

const TIER_MESSAGES = {
  [CompanionCardTier.Young]: 'rules.companionCard.tier.young',
  [CompanionCardTier.Mature]: 'rules.companionCard.tier.mature',
  [CompanionCardTier.Nimble]: 'rules.companionCard.tier.nimble',
  [CompanionCardTier.Savage]: 'rules.companionCard.tier.savage',
  [CompanionCardTier.Specialized]: 'rules.companionCard.tier.specialized',
} as const satisfies Record<CompanionCardTier, string>;

const SIZE_MESSAGES = {
  [Size.Tiny]: 'rules.facet.size.tiny',
  [Size.Small]: 'rules.facet.size.small',
  [Size.Medium]: 'rules.facet.size.medium',
  [Size.Large]: 'rules.facet.size.large',
  [Size.Huge]: 'rules.facet.size.huge',
  [Size.Gargantuan]: 'rules.facet.size.gargantuan',
} as const satisfies Record<Size, string>;

/**
 * An animal companion's stat block: name, species, tier and size, its status in words, Hit Points, AC, saves,
 * Perception, skills, Speeds, senses and traits. A dead or away companion keeps its numbers and says what it is in
 * words, never by colour alone. It asks to roll a skill, an attack or its damage and leaves the rolling to the sheet.
 *
 * Presentational (ADR-0028): the sheet derives the numbers from the master and passes them in.
 *
 * ```html
 * <pio-companion-card [companion]="companion()" />
 * ```
 */
@Component({
  selector: 'pio-companion-card',
  imports: [
    Badge,
    CompanionRules,
    CompanionSkills,
    CompanionStats,
    CompanionStrikes,
    Heading,
    Stack,
    Text,
    TraitChip,
    TranslocoPipe,
  ],
  templateUrl: './companion-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanionCard {
  public readonly companion = input.required<CompanionCardView>();
  /** The level of the companion's name. */
  public readonly headingLevel = input<HeadingLevel>(HeadingLevel.Three);
  /** A skill or attack check is to be rolled. */
  public readonly checked = output<CompanionCardCheck>();
  /** A damage roll is to be rolled. */
  public readonly damaged = output<CompanionCardDamage>();

  protected readonly Message = CompanionCardMessage;
  protected readonly statusMessages = STATUS_MESSAGES;
  protected readonly statusTones = STATUS_TONES;
  protected readonly tierMessages = TIER_MESSAGES;
  protected readonly sizeMessages = SIZE_MESSAGES;

  /** Only a companion that is with its master rolls. */
  protected readonly rollable = computed((): boolean => this.companion().status === CompanionCardStatus.Active);

  /** The line that says what an away or dead companion cannot do, if it is either. */
  protected readonly note = computed((): string | undefined => {
    const { status } = this.companion();

    if (status === CompanionCardStatus.Away) {
      return CompanionCardMessage.AwayNote;
    }

    return status === CompanionCardStatus.Dead ? CompanionCardMessage.DeadNote : undefined;
  });
}
