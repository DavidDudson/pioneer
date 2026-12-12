import type { ActiveCondition, ConditionInstanceId, PlayState } from '@pioneer/character/domain';
import type { LocaleFormat } from '@pioneer/frontier';
import type { ContentEntry, ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentKind, slugName } from '@pioneer/rules/sdk';
import type { ConditionValue, ContentId } from '@pioneer/rules/sdk';

/** Whether two reads of the conditions hold the same ones, so a play edit that leaves them alone derives nothing again. */
export function sameConditions(
  left: ReadonlyArray<ActiveCondition> | undefined,
  right: ReadonlyArray<ActiveCondition> | undefined,
): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

/** The registry kind the conditions picker and the header read. */
export const CONDITION_CONTENT_KINDS: ReadonlyArray<ContentKind> = [ContentKind.Condition];

/** The highest value the sheet raises a valued condition to; the content sets no limit of its own. */
export const CONDITION_VALUE_MAX = 9;

/** A condition the content has, as the add picker offers it. */
export interface ConditionOption {
  readonly id: ContentId;
  readonly name: string;
  readonly valued: boolean;
}

/** A condition another one on the character brings with it, shown under it and not removable on its own. */
interface ImpliedView {
  readonly id: ContentId;
  readonly name: string;
}

/** One condition active on the character, as the header shows it. */
export interface ConditionView {
  readonly id: ConditionInstanceId;
  /** The condition's content entry, which the header's preview opens. */
  readonly condition: ContentId;
  readonly name: string;
  readonly valued: boolean;
  readonly value: ConditionValue | undefined;
  readonly implied: ReadonlyArray<ImpliedView>;
  /** The name of the active condition that overrides this one, if one does: it is suppressed while that lasts. */
  readonly overriddenBy: string | undefined;
}

/** The conditions of the registry's packs by id; the last pack's entry wins, as in the registry. */
function conditionEntries(registry: ContentRegistry): ReadonlyMap<ContentId, ConditionEntry> {
  const entries = registry.packs.flatMap((pack) => pack.otherEntries);

  return new Map(entries.flatMap((entry) => (isCondition(entry) ? [[entry.id, entry] as const] : [])));
}

type ConditionEntry = Extract<ContentEntry, { readonly kind: typeof ContentKind.Condition }>;

function isCondition(entry: ContentEntry): entry is ConditionEntry {
  return entry.kind === ContentKind.Condition;
}

/** The name of condition `id`, else the id itself while the content lacks it. */
export function conditionName(registry: ContentRegistry, id: ContentId): string {
  return conditionEntries(registry).get(id)?.name ?? id;
}

/** Every condition the content has, by name, for the add picker. */
export function conditionOptions(
  registry: ContentRegistry,
  format: Pick<LocaleFormat, 'compareNames'>,
): ReadonlyArray<ConditionOption> {
  return [...conditionEntries(registry).values()]
    .map((entry) => ({ id: entry.id, name: entry.name, valued: entry.data.valued }))
    .toSorted((left, right) => format.compareNames(left.name, right.name));
}

/**
 * Each condition active on the character with its value, the conditions it implies and, when another active condition
 * overrides it, which. A condition the content lacks is left out, as nothing can be said of it.
 */
export function conditionViews(
  registry: ContentRegistry,
  active: ReadonlyArray<ActiveCondition>,
): ReadonlyArray<ConditionView> {
  const entries = conditionEntries(registry);

  const overriders = active.flatMap(({ condition }) => {
    const entry = entries.get(condition);

    return entry === undefined ? [] : entry.data.overrides.map((overridden) => ({ overridden, by: entry.name }));
  });

  return active.flatMap((each): Array<ConditionView> => {
    const entry = entries.get(each.condition);

    if (entry === undefined) {
      return [];
    }

    const implied = entry.data.implies.flatMap((id): Array<ImpliedView> => {
      const named = entries.get(id);

      return named === undefined ? [] : [{ id, name: named.name }];
    });

    return [
      {
        id: each.id,
        condition: each.condition,
        name: entry.name,
        valued: entry.data.valued,
        value: each.value,
        implied,
        overriddenBy: overriders.find(({ overridden }) => overridden === each.condition)?.by,
      },
    ];
  });
}

/**
 * The name parts of the slugs of the conditions on the character, the death track's first (`dying`, `wounded`,
 * `doomed`), each once, as a party avatar takes them. A condition the content lacks is left out.
 */
export function conditionSlugs(
  registry: ContentRegistry,
  play: Pick<PlayState, 'conditions' | 'dying' | 'wounded' | 'doomed' | 'dead'>,
): ReadonlyArray<string> {
  const slugs = new Map(registry.packs.flatMap((pack) => pack.otherEntries.map((entry) => [entry.id, entry.slug])));

  const track = [
    play.dying > 0 || play.dead ? 'dying' : undefined,
    play.wounded > 0 ? 'wounded' : undefined,
    play.doomed > 0 ? 'doomed' : undefined,
  ];

  const named = play.conditions.map(({ condition }) => {
    const slug = slugs.get(condition);

    return slug === undefined ? undefined : slugName(slug);
  });

  return [...new Set([...track, ...named].filter((name) => name !== undefined))];
}
