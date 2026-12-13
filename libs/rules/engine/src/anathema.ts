import { AnathemaTag, EntrySlug } from '@pioneer/rules/sdk';

/**
 * The actions that break each anathema, by entry slug, so the same action printed in several packs matches in each. A
 * short allowlist on purpose: a wrong match would mark a legal action as a violation, so an anathema no action plainly
 * breaks has no entry and stays prose (Kill, which every deity qualifies, has none). Create undead is what the
 * thrall-making necromancer feats do; spells are not on the action list.
 */
const BREAKS: Readonly<Record<AnathemaTag, ReadonlySet<EntrySlug>>> = {
  [AnathemaTag.Lie]: new Set([EntrySlug.parse('action:lie')]),
  [AnathemaTag.CreateUndead]: new Set([
    EntrySlug.parse('feat:instant-army'),
    EntrySlug.parse('feat:instinctual-creation'),
  ]),
};

/** The anathema among `tags` that using the action with entry slug `slug` breaks; in the order of `tags`. */
export function brokenAnathema(
  slug: EntrySlug | undefined,
  tags: ReadonlyArray<AnathemaTag>,
): ReadonlyArray<AnathemaTag> {
  return slug === undefined ? [] : tags.filter((tag) => BREAKS[tag].has(slug));
}
