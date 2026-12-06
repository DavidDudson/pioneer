import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { expect, waitFor, within } from 'storybook/test';

import { ContentBrowserTier } from '../browser-state';
import {
  BROWSER_FIELDS,
  BROWSER_LIST,
  BROWSER_ROWS,
  FILTERED_STATE,
  HIDDEN_FIELDS,
  LEGACY_LIST,
  LISTING_STATE,
  loaded,
  PICKED_STATE,
  SHIELD_BLOCK_CARD,
} from '../testing/browser-fixtures';
import { ContentBrowserView } from './content-browser-view.component';

type ContentBrowserStory = StoryObj<ContentBrowserView>;

const meta: Meta<ContentBrowserView> = {
  title: 'Content/Content browser',
  component: ContentBrowserView,
  args: {
    state: LISTING_STATE,
    kindOptions: [],
    fields: BROWSER_FIELDS,
    list: loaded(BROWSER_LIST),
    entry: loaded({ card: SHIELD_BLOCK_CARD, stores: [], untranslated: false }),
    columns: [],
  },
};

export default meta;

const FIRST_NAME = BROWSER_ROWS[0]?.name ?? '';

/** Full width: the search, the kinds, the filter bar over the table. */
export const Page: ContentBrowserStory = {
  args: { tier: ContentBrowserTier.Page },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(async () => {
      await expect(canvas.getByRole('searchbox')).toBeVisible();
    });
  },
};

/** Two chips of one property, one excluding a value the server counted none of: both stay in the bar to be cleared. */
export const PageHiddenExclusion: ContentBrowserStory = {
  args: { tier: ContentBrowserTier.Page, state: FILTERED_STATE, fields: HIDDEN_FIELDS },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText('Evil').length).toBeGreaterThan(0);
    await expect(canvas.getAllByText('Fighter').length).toBeGreaterThan(0);
  },
};

/** Narrow, for a side drawer: the search and a compact filter bar over a list of names that open in place. */
export const Panel: ContentBrowserStory = {
  args: { tier: ContentBrowserTier.Panel },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(async () => {
      await expect(canvas.getByRole('button', { name: FIRST_NAME })).toBeVisible();
    });
  },
};

/** The panel listing a legacy entry: its name carries a Legacy badge. */
export const PanelLegacy: ContentBrowserStory = {
  args: { tier: ContentBrowserTier.Panel, list: loaded(LEGACY_LIST) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(async () => {
      await expect(canvas.getByText('Legacy')).toBeVisible();
    });
  },
};

/** The panel with an entry picked: the entry, and a way back to the list. */
export const PanelEntry: ContentBrowserStory = {
  args: { tier: ContentBrowserTier.Panel, state: PICKED_STATE },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(async () => {
      await expect(canvas.getByRole('button', { name: 'Back to the list' })).toBeVisible();
    });
  },
};

/** Compact, for a hover: the picked entry alone. */
export const Preview: ContentBrowserStory = {
  args: { tier: ContentBrowserTier.Preview, state: PICKED_STATE },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(async () => {
      await expect(canvas.getByText('Shield Block')).toBeVisible();
    });
  },
};
