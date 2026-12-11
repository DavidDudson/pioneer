import { ContentId, CopperValue } from '@pioneer/rules/sdk';
import { Pg } from '@pioneer/shared/kernel';
import * as z from 'zod';

import { TaskLevel } from './earn-income-fields';

/** The days a Craft takes to set up before its check: four, as the rules have it (Player Core). */
export const CRAFTING_SETUP_DAYS = 4;

/** The most days one project is worked: a year. */
export const CRAFT_DAYS_MAX = 365;

/** A number of days of crafting work. */
export const CraftDays = Pg.smallint().min(1).max(CRAFT_DAYS_MAX).brand<'CraftDays'>();

export type CraftDays = z.infer<typeof CraftDays>;

/** The days of a project already worked. */
export const CraftProgress = Pg.smallint().min(0).max(CRAFT_DAYS_MAX).brand<'CraftProgress'>();

export type CraftProgress = z.infer<typeof CraftProgress>;

/** What the caller reads from content to start a project: the item's level and its price, in copper. */
export interface CraftedItem {
  readonly level: TaskLevel;
  readonly price: CopperValue;
}

/**
 * A character's one crafting project: the item, kept with its level and price from the day it started so a later
 * rules change doesn't move it, the raw materials paid and the days worked (the first four are the setup).
 */
export const CraftingProject = z.strictObject({
  item: ContentId,
  level: TaskLevel,
  price: CopperValue,
  materials: CopperValue,
  daysDone: CraftProgress,
});

export type CraftingProject = z.infer<typeof CraftingProject>;
