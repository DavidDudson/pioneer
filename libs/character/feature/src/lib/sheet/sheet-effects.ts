import { effectContent, EffectSourceKind, formRanks, isPolymorphEntry, steppedBadge } from '@pioneer/character/domain';
import type {
  ActiveEffect,
  CounterTerms,
  EffectBadgeValue,
  EffectInstanceId,
  EffectTerms,
} from '@pioneer/character/domain';
import { RuleElementKey } from '@pioneer/rules/rule-elements';
import type { ContentEntry, ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentKind, EffectBadgeType, RollOption, SpellRank } from '@pioneer/rules/sdk';
import type { ContentId, DamageFormula } from '@pioneer/rules/sdk';

/** The registry kind the effects picker and the sheet's effect list read. */
export const EFFECT_CONTENT_KINDS: ReadonlyArray<ContentKind> = [ContentKind.Effect];

/** Whether two reads of the effects hold the same ones, so a play edit that leaves them alone derives nothing again. */
export function sameEffects(
  left: ReadonlyArray<ActiveEffect> | undefined,
  right: ReadonlyArray<ActiveEffect> | undefined,
): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

/** An effect the content has, as the add picker offers it. */
export interface EffectOption {
  readonly id: ContentId;
  readonly name: string;
  /** The formula its badge rolls when it is applied, if the badge is rolled. */
  readonly formula: DamageFormula | undefined;
  /** Whether it is a polymorph effect, which is cast at a rank and replaces the one before. */
  readonly polymorph: boolean;
  /** The lowest rank it can be cast at: its own level. */
  readonly rankFloor: SpellRank;
  /** The forms its choice offers, each the roll option that picks the rules for it; none when it offers none. */
  readonly forms: ReadonlyArray<FormChoice>;
}

/** One form an effect offers: the roll option its choice sets, its name, and the lowest rank it is offered at. */
interface FormChoice {
  readonly option: RollOption;
  readonly label: string;
  readonly lowestRank: SpellRank | undefined;
}

/** Where an effect came from, as the sheet words it. */
interface EffectSourceView {
  readonly kind: EffectSourceKind;
  /** The ally who gave it; undefined for the character itself and for a GM. */
  readonly name: string | undefined;
}

/** A line of what an effect was applied with: a message key and the parameters it reads. */
interface EffectDetail {
  readonly key: string;
  readonly params: Readonly<Record<string, string | number>>;
}

/** One effect active on the character, as the sheet lists it. */
export interface EffectView {
  readonly id: EffectInstanceId;
  /** The effect's content entry, which the sheet's preview opens. */
  readonly effect: ContentId;
  readonly name: string;
  readonly source: EffectSourceView;
  /** Whether the GM put it there. Effects do not say whether it is a spell, so a new save may end any such effect. */
  readonly fromGm: boolean;
  /** Rounds left, for an effect with a clock. */
  readonly remaining: number | undefined;
  /** The uses left, for a boon that counts uses down; spending one is the Use button. */
  readonly uses: number | undefined;
  readonly badge: EffectBadgeValue | undefined;
  /** The rounds left, and the form and rank of a polymorph effect: muted lines the list shows after its name. */
  readonly details: ReadonlyArray<EffectDetail>;
  /** The counter a badge steps through, for an effect whose badge is one. */
  readonly counter: CounterTerms | undefined;
  /** Whether the counter has a step up and a step down left: it holds at its bounds unless it loops. */
  readonly canRaise: boolean;
  readonly canLower: boolean;
}

type EffectEntry = Extract<ContentEntry, { readonly kind: typeof ContentKind.Effect }>;

function isEffect(entry: ContentEntry): entry is EffectEntry {
  return entry.kind === ContentKind.Effect;
}

/** The effects of the registry's packs by id; the last pack's entry wins, as in the registry. */
function effectEntries(registry: ContentRegistry): ReadonlyMap<ContentId, EffectEntry> {
  const entries = registry.packs.flatMap((pack) => pack.otherEntries);

  return new Map(entries.flatMap((entry) => (isEffect(entry) ? [[entry.id, entry] as const] : [])));
}

/**
 * The forms the effect's first `ChoiceSet` offers, as the roll options picking them set; none for an effect without
 * one. Later sets choose something else about the form (Humanoid Form's vision), not the form.
 */
function formChoicesOf(entry: EffectEntry): ReadonlyArray<FormChoice> {
  const lowest = formRanks(entry.rules);

  const sets = entry.rules.flatMap((rule): Array<Array<FormChoice>> => {
    if (rule.key !== RuleElementKey.ChoiceSet || rule.rollOption === undefined || !Array.isArray(rule.choices)) {
      return [];
    }

    const { rollOption } = rule;

    return [
      rule.choices.map(({ value, label }) => {
        const option = RollOption.parse(`${rollOption}:${value}`);

        return { option, label, lowestRank: lowest.get(option) };
      }),
    ];
  });

  return sets[0] ?? [];
}

/** The lowest rank an effect is cast at: its level, never below the first rank. */
function rankFloorOf(entry: EffectEntry): SpellRank {
  const level = SpellRank.safeParse(entry.level);

  return level.success ? level.data : SpellRank.parse(1);
}

function formulaOf(terms: EffectTerms | undefined): DamageFormula | undefined {
  return terms?.badge?.type === EffectBadgeType.Formula ? terms.badge.formula : undefined;
}

/** Every effect the content has, by name, for the add picker. */
export function effectOptions(registry: ContentRegistry): ReadonlyArray<EffectOption> {
  const terms = effectContent(registry);

  return [...effectEntries(registry).values()]
    .map((entry) => ({
      id: entry.id,
      name: entry.name,
      formula: formulaOf(terms.get(entry.id)),
      polymorph: isPolymorphEntry(entry.traits, entry.rules),
      rankFloor: rankFloorOf(entry),
      forms: formChoicesOf(entry),
    }))
    .toSorted((left, right) => left.name.localeCompare(right.name));
}

function counterOf(terms: EffectTerms | undefined): CounterTerms | undefined {
  return terms?.badge?.type === EffectBadgeType.Counter ? terms.badge : undefined;
}

/** Whether a counter at `badge` has a step up or down left: it holds at its bounds unless it loops. */
function canStep(counter: CounterTerms | undefined, badge: EffectBadgeValue | undefined, up: boolean): boolean {
  return counter !== undefined && badge !== undefined && steppedBadge(counter, badge, up) !== badge;
}

/** The line naming who gave an effect, for an ally's or the GM's; the character's own has none. */
function sourceDetail(source: ActiveEffect['source']): ReadonlyArray<EffectDetail> {
  if (source.kind === EffectSourceKind.Ally) {
    return [{ key: 'character.sheet.effects.fromAlly', params: { name: source.name } }];
  }

  return source.kind === EffectSourceKind.Gm ? [{ key: 'character.sheet.effects.fromGm', params: {} }] : [];
}

/** The rounds left, the form chosen and the rank cast at, as lines the list shows. */
function detailsOf(entry: EffectEntry, each: ActiveEffect): ReadonlyArray<EffectDetail> {
  const form = formChoicesOf(entry).find(({ option }) => option === each.form);

  return [
    ...(each.remaining === undefined
      ? []
      : [{ key: 'character.sheet.effects.remaining', params: { count: each.remaining } }]),
    ...(each.uses === undefined ? [] : [{ key: 'character.sheet.effects.usesLeft', params: { count: each.uses } }]),
    ...(form === undefined ? [] : [{ key: 'character.sheet.effects.form', params: { name: form.label } }]),
    ...(each.rank === undefined ? [] : [{ key: 'character.sheet.effects.rank', params: { rank: each.rank } }]),
    ...sourceDetail(each.source),
  ];
}

/** Each effect active on the character with its source, rounds left and badge. An effect the content lacks is left out. */
export function effectViews(registry: ContentRegistry, active: ReadonlyArray<ActiveEffect>): ReadonlyArray<EffectView> {
  const entries = effectEntries(registry);
  const terms = effectContent(registry);

  return active.flatMap((each): Array<EffectView> => {
    const entry = entries.get(each.effect);

    if (entry === undefined) {
      return [];
    }

    const counter = counterOf(terms.get(each.effect));

    return [
      {
        id: each.id,
        effect: each.effect,
        name: entry.name,
        fromGm: each.source.kind === EffectSourceKind.Gm,
        source: {
          kind: each.source.kind,
          name: each.source.kind === EffectSourceKind.Ally ? each.source.name : undefined,
        },
        remaining: each.remaining,
        uses: each.uses,
        badge: each.badge,
        details: detailsOf(entry, each),
        counter,
        canRaise: canStep(counter, each.badge, true),
        canLower: canStep(counter, each.badge, false),
      },
    ];
  });
}

/** The badge one step up or down from its value, held at its bounds or looped as the content says. */
export function steppedView(view: EffectView, up: boolean): EffectBadgeValue | undefined {
  return view.counter === undefined || view.badge === undefined
    ? undefined
    : steppedBadge(view.counter, view.badge, up);
}

/** The ids of the polymorph effects among `active`: the form the character is in, and any a newer one replaced. */
function polymorphIds(registry: ContentRegistry, active: ReadonlyArray<ActiveEffect>): ReadonlySet<EffectInstanceId> {
  const terms = effectContent(registry);

  return new Set(
    active
      .values()
      .filter(({ effect }) => terms.get(effect)?.polymorph === true)
      .map(({ id }) => id),
  );
}

/** The form the character is in: its newest polymorph effect, the one that wins; undefined in no form. */
export function activeFormOf(registry: ContentRegistry, active: ReadonlyArray<ActiveEffect>): EffectView | undefined {
  const forms = polymorphIds(registry, active);
  const newest = active.findLast(({ id }) => forms.has(id));

  return newest === undefined ? undefined : effectViews(registry, [newest]).at(0);
}

/** `active` without its polymorph effects: the effects the character has outside any form. */
export function withoutForms(
  registry: ContentRegistry,
  active: ReadonlyArray<ActiveEffect>,
): ReadonlyArray<ActiveEffect> {
  const forms = polymorphIds(registry, active);

  return active.filter(({ id }) => !forms.has(id));
}
