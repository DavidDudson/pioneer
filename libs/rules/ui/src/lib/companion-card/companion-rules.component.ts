import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { DescriptionItem, DescriptionList, Text } from '@pioneer/frontier';

/** Message keys the rules text renders with, spelled out so the key check sees them. */
const CompanionRulesMessage = {
  Support: 'rules.companionCard.support',
  Maneuver: 'rules.companionCard.maneuver',
} as const;

/** The Support Benefit and the advanced maneuver of a companion, as the content words them. */
@Component({
  selector: 'pio-companion-rules',
  imports: [DescriptionItem, DescriptionList, Text, TranslocoPipe],
  templateUrl: './companion-rules.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompanionRules {
  public readonly support = input<string>();
  public readonly maneuver = input<string>();

  protected readonly Message = CompanionRulesMessage;
}
