import type { SelectOption } from '@pioneer/frontier';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import type { ContentId, ContentKind } from '@pioneer/rules/sdk';

/** A piece of content a build lists: its id and its name. */
export interface NamedContent {
  readonly id: ContentId;
  readonly name: string;
}

/** A listed piece of content: its id, and its name, which is the id itself when no loaded pack defines it. */
export interface HeldView {
  readonly id: ContentId;
  readonly name: string;
}

/** What the build lists, in the order it was added, each named from the content that has it. */
export function heldViews(
  held: ReadonlyArray<ContentId>,
  options: ReadonlyArray<NamedContent>,
): ReadonlyArray<HeldView> {
  return held.map((id) => ({ id, name: options.find((option) => option.id === id)?.name ?? id }));
}

/** What can still be added: every piece of content the build does not list. */
export function unheldChoices(
  held: ReadonlyArray<ContentId>,
  options: ReadonlyArray<NamedContent>,
): ReadonlyArray<SelectOption<string>> {
  return options.flatMap(({ id, name }) => (held.includes(id) ? [] : [{ value: id, label: name }]));
}

/** The loaded content of `kind` outside the typed kinds, by name. */
export function contentOfKind(registry: ContentRegistry, kind: ContentKind): ReadonlyArray<NamedContent> {
  return registry.packs
    .flatMap((pack) => pack.otherEntries)
    .flatMap(({ id, name, kind: entryKind }) => (entryKind === kind ? [{ id, name }] : []))
    .toSorted((left, right) => left.name.localeCompare(right.name));
}
