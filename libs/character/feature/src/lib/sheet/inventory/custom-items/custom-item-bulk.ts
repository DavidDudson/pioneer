import { Bulk, BulkWeight } from '@pioneer/rules/sdk';
import * as z from 'zod';

/** What the player types for a custom item's Bulk: L for light, a whole number, or 0 or - for none. */
export const BulkDraft = z
  .string()
  .trim()
  .regex(/^(?:[-0l]|[1-9]\d{0,3})$/iu);

/** The Bulk `draft` names (a draft `BulkDraft` accepts). */
export function bulkOfDraft(draft: string): Bulk {
  const text = BulkDraft.parse(draft).toLowerCase();

  if (text === 'l') {
    return BulkWeight.Light;
  }

  return text === '-' || text === '0' ? BulkWeight.Negligible : Bulk.parse(Number(text));
}

/** `bulk` as the player types it. */
export function draftOfBulk(bulk: Bulk | undefined): string {
  if (bulk === BulkWeight.Light) {
    return 'L';
  }

  return bulk === undefined || bulk === BulkWeight.Negligible ? '0' : String(bulk);
}
