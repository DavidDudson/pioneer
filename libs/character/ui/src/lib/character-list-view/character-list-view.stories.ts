import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { expect, waitFor, within } from 'storybook/test';

import {
  ALL_CHARACTERS,
  CHARACTER_COLUMNS,
  CHARACTER_FIELDS,
  COMFORTABLE,
  FILTERED_CHARACTERS,
  FILTERS,
  loaded,
  NO_CHARACTERS,
  NO_MATCHES,
  pagesOf,
  pending,
} from '../testing/character-list-fixtures';
import { CharacterListView } from './character-list-view.component';

type CharacterListStory = StoryObj<CharacterListView>;

const meta: Meta<CharacterListView> = {
  title: 'Character/Character list',
  component: CharacterListView,
  args: {
    fields: CHARACTER_FIELDS,
    filters: [],
    search: '',
    columns: CHARACTER_COLUMNS,
    sorting: [],
    visible: undefined,
    density: COMFORTABLE,
    presets: [],
    views: [],
    currentView: undefined,
    savedNames: [],
    list: loaded(ALL_CHARACTERS),
    pages: pagesOf(false),
  },
};

export default meta;

/** The search, the filter bar and a table row per character. */
export const Default: CharacterListStory = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('searchbox')).toBeVisible();
    await waitFor(async () => expect(canvas.getByText('Kyra')).toBeVisible());
    await expect(canvas.getByText('3 characters')).toBeVisible();
  },
};

/** A level range and a class as chips, over the characters they keep. */
export const Filtered: CharacterListStory = {
  args: { filters: FILTERS, search: 'val', list: loaded(FILTERED_CHARACTERS) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('2 characters')).toBeVisible();
  },
};

/** More characters on the server than the page shows: a button loads the next page in place. */
export const LoadMore: CharacterListStory = {
  args: { pages: pagesOf(true) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(async () => expect(canvas.getByRole('button', { name: 'Load more' })).toBeVisible());
  },
};

/** The first page is on its way: a skeleton table in place of the characters. */
export const Loading: CharacterListStory = {
  args: { list: pending() },
};

/** No characters yet: why, and the next step. */
export const Empty: CharacterListStory = {
  args: { list: loaded(NO_CHARACTERS) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(async () => expect(canvas.getByText('No characters yet.')).toBeVisible());
  },
};

/** Filters that nothing passes: a way to clear them. */
export const NoMatches: CharacterListStory = {
  args: { filters: FILTERS, list: loaded(NO_MATCHES) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(async () => expect(canvas.getByRole('button', { name: 'Clear filters' })).toBeVisible());
  },
};
