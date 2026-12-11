import type { Meta, StoryObj } from '@analogjs/storybook-angular';
import { Size, Trait } from '@pioneer/rules/sdk';
import { expect, userEvent, within } from 'storybook/test';

import { CompanionCardMovement, CompanionCardStatus, CompanionCardTier } from './companion-card';
import type { CompanionCardView } from './companion-card';
import { CompanionCard } from './companion-card.component';

type CompanionCardStory = StoryObj<CompanionCard>;

const BRUNO: CompanionCardView = {
  name: 'Bruno',
  species: 'Bear',
  tier: CompanionCardTier.Mature,
  size: Size.Large,
  status: CompanionCardStatus.Active,
  hitPoints: { current: 38, max: 38, temp: 0 },
  armorClass: 22,
  saves: { fortitude: 11, reflex: 9, will: 8 },
  perception: 8,
  strikes: [
    { key: 'jaws', name: 'Jaws', attack: 9, damage: '1d8+2 piercing', expression: '1d8+2', traits: [] },
    {
      key: 'claw',
      name: 'Claw',
      attack: 9,
      damage: '1d6+2 slashing',
      expression: '1d6+2',
      traits: [Trait.parse('agile'), Trait.parse('magical')],
    },
  ],
  skills: [
    { name: 'Athletics', modifier: 9 },
    { name: 'Stealth', modifier: 7 },
  ],
  speeds: [
    { movement: CompanionCardMovement.Land, feet: 35 },
    { movement: CompanionCardMovement.Swim, feet: 20 },
  ],
  senses: ['Low-light vision', 'Scent (imprecise) 30 feet'],
  traits: [Trait.parse('animal'), Trait.parse('minion')],
};

const meta: Meta<CompanionCard> = {
  title: 'Rules/Companion card',
  component: CompanionCard,
  args: { companion: BRUNO },
};

export default meta;

/** An unhurt companion: every row, with its status in words. */
export const Full: CompanionCardStory = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { name: 'Bruno' })).toBeVisible();
    await expect(canvas.getByText('Active')).toBeVisible();
  },
};

/** A companion whose content holds a Support Benefit and an advanced maneuver. */
export const WithSupportAndManeuver: CompanionCardStory = {
  args: {
    companion: {
      ...BRUNO,
      support: 'Until the start of your next turn, your Strikes deal 1d8 extra damage to creatures it threatens.',
      maneuver: 'Bear Hug: grab a creature it hit with both Strikes this turn.',
    },
  },
};

/** Each number opens in place onto what it is made of; the roll buttons show the same lines on hover. */
export const WithBreakdown: CompanionCardStory = {
  args: {
    companion: {
      ...BRUNO,
      breakdowns: {
        hitPoints: [
          { name: 'Species', value: 8 },
          { name: 'Level', value: 24 },
          { name: 'CON modifier', value: 8 },
        ],
        armorClass: [
          { name: 'Base', value: 10 },
          { name: 'DEX modifier', value: 2 },
          { name: 'Trained proficiency', value: 6 },
          { name: 'Mature tier', value: 4 },
        ],
        fortitude: [{ name: 'CON modifier', value: 4 }],
        reflex: [{ name: 'DEX modifier', value: 2 }],
        will: [{ name: 'WIS modifier', value: 1 }],
        perception: [{ name: 'WIS modifier', value: 1 }],
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The lines sit in a closed disclosure behind the number, so open Armor Class first.
    await userEvent.click(canvas.getByText(String(BRUNO.armorClass)));
    await expect(canvas.getByText('Base')).toBeVisible();
  },
};

/** A hurt companion with temporary Hit Points. */
export const Injured: CompanionCardStory = {
  args: { companion: { ...BRUNO, hitPoints: { current: 12, max: 38, temp: 5 } } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('5 temporary Hit Points')).toBeVisible();
  },
};

/** A dead companion: "Dead" in text, numbers kept. */
export const Dead: CompanionCardStory = {
  args: { companion: { ...BRUNO, status: CompanionCardStatus.Dead, hitPoints: { current: 0, max: 38, temp: 0 } } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Dead')).toBeVisible();
  },
};

/** A companion that is not the active one: named as away, numbers kept. */
export const Away: CompanionCardStory = {
  args: { companion: { ...BRUNO, status: CompanionCardStatus.Away } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Away')).toBeVisible();
  },
};

/** A mount with a rider on it. */
export const Mounted: CompanionCardStory = {
  args: { companion: { ...BRUNO, name: 'Dapple', species: 'Horse', mounted: true } },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('Mounted')).toBeVisible();
  },
};
