import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Badge, DescriptionItem, DescriptionList, Text } from '@pioneer/frontier';

/** Message keys the rules text renders with, spelled out so the key check sees them. */
const CompanionRulesMessage = {
  Support: 'rules.companionCard.support',
  Maneuver: 'rules.companionCard.maneuver',
  SupportActive: 'rules.companionCard.supportActive',
} as const;

/** The Support Benefit and the advanced maneuver of a companion, as the content words them. */
@Component({
  selector: 'pio-companion-rules',
  imports: [Badge, DescriptionItem, DescriptionList, Text, TranslocoPipe],
  templateUrl: './companion-rules.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanionRules {
  public readonly support = input<string>();
  public readonly maneuver = input<string>();
  /** The master used Support: the benefit applies until the start of its next turn. */
  public readonly active = input<boolean>(false);

  protected readonly Message = CompanionRulesMessage;
}
