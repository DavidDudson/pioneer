import type { Meta, StoryObj } from '@analogjs/storybook-angular';

import { FacetLabelsCell } from './facet-labels-cell.component';

type FacetLabelsStory = StoryObj<FacetLabelsCell>;

const meta: Meta<FacetLabelsCell> = {
  title: 'Rules/Properties/Facet labels',
  component: FacetLabelsCell,
  args: { value: ['rules.facet.featCategory.class'] },
};

export default meta;

/** One value of a closed set, as `fromFacet` reads a feat's category. */
export const Single: FacetLabelsStory = {};

/** A facet with several values. */
export const Several: FacetLabelsStory = {
  args: { value: ['rules.facet.tradition.arcane', 'rules.facet.tradition.occult'] },
};

/** An entry the facet has no value for. */
export const Unknown: FacetLabelsStory = { args: { value: ['rules.facet.unknown'] } };
