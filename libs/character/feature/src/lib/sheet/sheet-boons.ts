import type { SelectOption } from '@pioneer/frontier';
import type { ContentId } from '@pioneer/rules/sdk';

import type { EffectOption } from './sheet-effects';

/** A permanent boon the build carries: its id, and its name, which is the id itself when no loaded pack defines it. */
export interface BoonView {
  readonly id: ContentId;
  readonly name: string;
}

/** The boons the build carries, in the order they were added, each named from the effects the content has. */
export function boonViews(
  held: ReadonlyArray<ContentId>,
  options: ReadonlyArray<EffectOption>,
): ReadonlyArray<BoonView> {
  return held.map((id) => ({ id, name: options.find((option) => option.id === id)?.name ?? id }));
}

/** The effects a boon can still be added from: every one the content has but the build carries. */
export function boonChoices(
  held: ReadonlyArray<ContentId>,
  options: ReadonlyArray<EffectOption>,
): ReadonlyArray<SelectOption<string>> {
  return options.flatMap(({ id, name }) => (held.includes(id) ? [] : [{ value: id, label: name }]));
}
