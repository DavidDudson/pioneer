import type { Chip } from '../picker-cells/chip-list/chip-list.component';

/** Words as plain chips, in the order given. */
export function chipsOf(labels: ReadonlyArray<string>): ReadonlyArray<Chip> {
  return labels.map((label): Chip => ({ label }));
}
