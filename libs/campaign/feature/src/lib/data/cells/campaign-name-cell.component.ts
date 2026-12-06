import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Campaign } from '@pioneer/campaign/domain';
import { Link } from '@pioneer/frontier';

/** The name property's cell in the campaign list: the name as a link to the campaign. */
@Component({
  selector: 'pio-campaign-name-cell',
  imports: [Link],
  templateUrl: './campaign-name-cell.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampaignNameCell {
  public readonly entity = input.required<Pick<Campaign, 'id' | 'name'>>();
}
