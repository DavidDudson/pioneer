import { CAMPAIGN_FILTER_PROPERTIES, CampaignFilterProperty } from '@pioneer/campaign/domain';
import { filterCodec, FilterKind as BarKind } from '@pioneer/frontier';
import type { FilterCodec, FilterCondition, FilterField } from '@pioneer/frontier';
import { FilterKind, FilterOperator } from '@pioneer/shared/kernel';
import type { FilterCondition as WireCondition } from '@pioneer/shared/kernel';

/** The headers of the filter bar's fields, spelled out in full so the key check sees them. */
export const CampaignFieldMessage = {
  Name: 'campaign.list.columns.name',
  Members: 'campaign.list.columns.members',
} as const;

/** How a property of the server's filters is offered in the bar: text is typed, a number is a range. */
const BAR_KIND: Readonly<Record<FilterKind, (typeof BarKind)[keyof typeof BarKind]>> = {
  [FilterKind.Text]: BarKind.Text,
  [FilterKind.Number]: BarKind.Range,
  [FilterKind.Set]: BarKind.Set,
  [FilterKind.Flag]: BarKind.Flag,
  [FilterKind.EntityRef]: BarKind.EntityRef,
};

const LABELS: Readonly<Record<CampaignFilterProperty, string>> = {
  name: CampaignFieldMessage.Name,
  members: CampaignFieldMessage.Members,
};

/** What the filter bar offers: a field for each of `CAMPAIGN_FILTER_PROPERTIES`, labelled by `label`. */
export function campaignFilterFields(label: (key: string) => string): ReadonlyArray<FilterField> {
  return CampaignFilterProperty.options.map((id) => ({
    id,
    label: label(LABELS[id]),
    kind: BAR_KIND[CAMPAIGN_FILTER_PROPERTIES[id]],
  }));
}

/** The filter text of the chips, which names fields by id, so it needs no labels to be read. */
export function campaignFilterCodec(): FilterCodec {
  return filterCodec(() => campaignFilterFields((key) => key));
}

/**
 * The chips and the words in the name search as the server's conditions. The words match any part of a name; none
 * make no condition.
 */
export function wireCampaignFilters(conditions: ReadonlyArray<FilterCondition>, search: string): Array<WireCondition> {
  const words = search.trim();

  return [
    ...conditions.map(({ field, operator, values }) => ({ property: field, operator, values: [...values] })),
    ...(words === ''
      ? []
      : [{ property: CampaignFilterProperty.enum.name, operator: FilterOperator.Contains, values: [words] }]),
  ];
}

/** Whether a chip or the words narrow the list. */
export function isNarrowed(conditions: ReadonlyArray<FilterCondition>, search: string): boolean {
  return conditions.length > 0 || search.trim() !== '';
}
