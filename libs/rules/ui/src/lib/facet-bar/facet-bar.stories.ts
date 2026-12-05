import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { CommonFacet, FacetValue, RangeBound, SelectionKind } from '@pioneer/rules/sdk';
import type { FilterState } from '@pioneer/rules/sdk';
import { expect, within } from 'storybook/test';

import { SHOP_FACET_COUNTS } from '../testing/facet-bar-fixtures';
import { FacetBar } from './facet-bar.component';

type FacetBarStory = StoryObj<FacetBar>;

const meta: Meta<FacetBar> = {
  title: 'Rules/Facet Bar',
  component: FacetBar,
  args: { counts: SHOP_FACET_COUNTS, state: new Map() },
};

export default meta;

/** A shop's weapons and armour with nothing picked: the bar offers filters (a Filters button in a narrow canvas, Add filter in a wide one). */
export const Default: FacetBarStory = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('button', { name: /^Filters \(0\)$/u })).toBeVisible();
  },
};

const PICKED: FilterState = new Map([
  [CommonFacet.Level, { kind: SelectionKind.Range, min: undefined, max: RangeBound.parse(2) }],
  [CommonFacet.Rarity, { kind: SelectionKind.Values, include: [FacetValue.parse('uncommon')], exclude: [] }],
]);

/** Up to level 2, uncommon only: a chip for each facet that narrows the list. */
export const Picked: FacetBarStory = {
  args: { state: PICKED },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getAllByText(/Uncommon/u).length).toBeGreaterThan(0);
  },
};
