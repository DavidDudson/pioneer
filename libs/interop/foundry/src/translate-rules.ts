/* oxlint-disable eslint/max-lines -- where every Foundry rule element is shaped, one translator module for each kind */
import { RuleElement } from '@pioneer/rules/elements';
import { RuleElementKey } from '@pioneer/rules/sdk';
import type { ContentId } from '@pioneer/rules/sdk';
import type * as z from 'zod';

import { NO_REFERENCES } from './entry-references';
import type { EntryReferences } from './entry-references';
import { fromFoundryFormula } from './foundry-formula';
import { isLangKey, isUnresolved, localize } from './foundry-lang';
import type { LangValues, UnresolvedKey, UnresolvedText } from './foundry-lang';
import type { FoundryLang } from './foundry-release';
import { withActiveEffect } from './translate-active-effects';
import { withCreatureRule, withFormSpeedBrackets } from './translate-battle-form';
import type { FoundrySenses } from './translate-battle-form';
import { NO_POOLS, withFlatPicks, withPooledChoices, withPoolPath } from './translate-choice-pools';
import type { ChoicePools } from './translate-choice-pools';
import {
  foundryFlagOf,
  isUnread,
  readsPick,
  withChoiceObjects,
  withChoiceSet,
  withChoiceValues,
  withTagQuery,
} from './translate-choice-sets';
import { withSpecialization } from './translate-critical-specialization';
import { withDefenceTypes } from './translate-defences';
import { withFavoredWeaponRank } from './translate-favored-weapon';
import { withFontChoice } from './translate-font-choice';
import { withGrantedItems } from './translate-granted-items';
import {
  withAura,
  withChoiceGrant,
  withGrantedId,
  withGrantFields,
  withGrantValue,
  withPreselectedPicks,
} from './translate-grants';
import { withItemScope } from './translate-item-alterations';
import { withLanguageSlots } from './translate-language-slots';
import { withMartialProficiency } from './translate-martial-proficiency';
// oxlint-disable-next-line import/max-dependencies -- where every Foundry rule element is shaped, one translator module for each kind
import { withDiceFormula, withModifierFields } from './translate-modifiers';
import { withNoteText } from './translate-notes';
import {
  ambiguousOwned,
  danglingPick,
  ownedFlagsOf,
  ownedFlagsOnce,
  pickedFlagsIn,
  withOwnedPicks,
} from './translate-owned-picks';
import { suboptionOptionsOf, withRollScope } from './translate-roll-options';
import { withSkillPathChoices } from './translate-skill-raises';
import { withoutStrikeExtras, withStrikeDamage, withStrikeScope } from './translate-strike';
import { withoutDropped } from './translate-token-rules';
import type { DroppedRule } from './translate-token-rules';

/**
 * An entry's Foundry rule elements, each run through `RuleElement`. One that fails is kept aside with its raw JSON
 * for the backlog, and the entry is imported without it. Lang keys in an element are resolved to English first.
 */

/** A Foundry rule element `RuleElement` rejects: the backlog item Epic 2.6 (#21) works through. */
export interface UntranslatedRule {
  readonly entry: ContentId;
  /** The element's `key`, or empty when it has none. */
  readonly key: string;
  /** The element as Foundry wrote it. */
  readonly raw: unknown;
}

function keyOf(raw: unknown): string {
  if (typeof raw !== 'object' || raw === null || !('key' in raw)) {
    return '';
  }

  return typeof raw.key === 'string' ? raw.key : '';
}

/** `raw` with a string `value` in Pioneer's reference spelling, the only formula field the envelope's elements share. */
function withPioneerFormula<Raw>(raw: Raw): Raw | Readonly<Record<string, unknown>> {
  if (typeof raw !== 'object' || raw === null || !('value' in raw) || typeof raw.value !== 'string') {
    return raw;
  }

  return { ...raw, value: fromFoundryFormula(raw.value) };
}

/** A field or array item left out because its lang key did not resolve. */
const OMITTED = Symbol('omitted');

/** A string's text when it is a lang key, else the string; `OMITTED`, reported, when the key does not resolve. */
function localizedString(
  value: string,
  context: RuleContext,
  unresolved: Array<UnresolvedKey>,
): string | typeof OMITTED {
  if (!isLangKey(value)) {
    return value;
  }

  const text = localize(context.lang, value, context.values);

  if (isUnresolved(text)) {
    unresolved.push(text);

    return OMITTED;
  }

  return text.text;
}

/** `value` with each lang key in it resolved; one that does not resolve is reported and its field or item left out. */
function localized(value: unknown, context: RuleContext, unresolved: Array<UnresolvedKey>): unknown {
  if (typeof value === 'string') {
    return localizedString(value, context, unresolved);
  }

  if (Array.isArray(value)) {
    return value.map((item) => localized(item, context, unresolved)).filter((item) => item !== OMITTED);
  }

  if (typeof value !== 'object' || value === null) {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value)
      .map(([field, item]) => [field, localized(item, context, unresolved)])
      .filter(([, item]) => item !== OMITTED),
  );
}

/** `raw` with Foundry's base `label` (a modifier's breakdown line, a toggle) as Pioneer's `display.label`. */
function withDisplayLabel<Raw>(raw: Raw): Raw | Readonly<Record<string, unknown>> {
  if (typeof raw !== 'object' || raw === null || !('label' in raw) || typeof raw.label !== 'string') {
    return raw;
  }

  const { label, ...rest } = raw;
  const display = 'display' in raw && typeof raw.display === 'object' ? raw.display : {};

  return { ...rest, display: { ...display, label } };
}

const withLabel = <Raw>(raw: Raw): Raw | Readonly<Record<string, unknown>> =>
  withMartialProficiency(withDisplayLabel(raw));

/** How an entry's elements resolve: references to other entries, and lang keys with the entry's own name. */
export interface RuleContext {
  readonly references?: EntryReferences;
  readonly lang: FoundryLang;
  readonly values: LangValues;
  /** What each Foundry sense fixes, for its `Sense` elements; without it they keep the acuity and range they give. */
  readonly senses?: FoundrySenses;
  /** The actor flags the import's items fill, which a `ChoiceSet` reading one lists; none when the caller made none. */
  readonly pools?: ChoicePools;
  /** The slug of the weapon entry the elements are on: its own attack and damage rolls are named by it. */
  readonly weapon?: boolean;
}

export interface RuleTranslation {
  readonly rules: ReadonlyArray<RuleElement>;
  readonly untranslated: ReadonlyArray<UntranslatedRule>;
  /** Elements dropped on purpose, as they only change a Foundry token. */
  readonly dropped: ReadonlyArray<DroppedRule>;
  /** Lang keys in the elements, translated or not, that had no English text. */
  readonly unresolvedText: ReadonlyArray<UnresolvedText>;
}

/** A raw rule element prepared two ways: as it was before `withChoiceSet`, and with it. */
interface PreparedRule {
  readonly raw: unknown;
  readonly plain: unknown;
  readonly chosen: unknown;
}

/** `raw` with its grant fields read, the content id a grant names, and the aura effects. */
function withGrants(raw: unknown, references: EntryReferences, entry: ContentId): unknown {
  const fields = withGrantFields(raw);
  const granted = withGrantedId(fields, references, entry);

  return withAura(granted, references);
}

function prepareRule(
  raw: unknown,
  context: RuleContext,
  {
    unresolved,
    owned,
    entry,
    suboptioned,
  }: {
    readonly unresolved: Array<UnresolvedKey>;
    readonly owned: ReadonlySet<string>;
    readonly entry: ContentId;
    readonly suboptioned: ReadonlySet<string>;
  },
): PreparedRule {
  const references = context.references ?? NO_REFERENCES;
  const text = withLabel(localized(withOwnedPicks(raw, owned), context, unresolved));
  const rolled = withRollScope(text, { item: context.values.item, suboptioned, weapon: context.weapon });
  const scoped = withDiceFormula(withDefenceTypes(withItemScope(rolled)));
  const options = withSpecialization(withNoteText(scoped, context), context);
  const granted = withGrants(withPioneerFormula(options), references, entry);
  const struck = withStrikeScope(withStrikeDamage(withoutStrikeExtras(granted, context.values.item)));
  const modifier = withModifierFields(struck);
  const queried = withLanguageSlots(withTagQuery(withGrantValue(modifier)));
  const font = withActiveEffect(withFavoredWeaponRank(withFontChoice(queried)));
  const senses = { references, senses: context.senses };

  return {
    raw,
    plain: withCreatureRule(font, senses),
    chosen: withCreatureRule(withChoiceSet(font, context.values.item, references), senses),
  };
}

/** The flags of the `ChoiceSet`s among `prepared` that translate. */
function declaredFlags(prepared: ReadonlyArray<PreparedRule>): ReadonlySet<string> {
  return new Set(
    prepared.flatMap(({ chosen }) => {
      const element = RuleElement.safeParse(chosen);

      return element.success && element.data.key === RuleElementKey.ChoiceSet ? [String(element.data.flag)] : [];
    }),
  );
}

type Parsed = z.ZodSafeParseResult<RuleElement>;

/** The flags (as the translated element spells them) of the `ChoiceSet`s whose pick an element in `failed` reads. */
function strandedFlags(prepared: ReadonlyArray<PreparedRule>, kept: ReadonlyArray<boolean>): ReadonlySet<string> {
  const failed = prepared.filter((_prepared, index) => kept[index] !== true);

  return new Set(
    prepared.flatMap(({ raw, chosen }, index) => {
      const foundry = foundryFlagOf(raw);
      const element = RuleElement.safeParse(chosen);

      const stranded =
        kept[index] === true && foundry !== undefined && failed.some((each) => readsPick(each.raw, foundry));

      return stranded && element.success && element.data.key === RuleElementKey.ChoiceSet
        ? [String(element.data.flag)]
        : [];
    }),
  );
}

/** Whether `element` is a `ChoiceSet` of one of `flags`, or reads its pick as a grant or a selector does. */
function isStranded(element: RuleElement, flags: ReadonlySet<string>): boolean {
  if (element.key === RuleElementKey.ChoiceSet) {
    return flags.has(String(element.flag));
  }

  const text = JSON.stringify(element);
  const picked = pickedFlagsIn(element);

  return [...flags].some((flag) => text.includes(`"choice":"${flag}"`) || picked.includes(flag));
}

/**
 * The elements of `standing` (undefined for one already kept for the backlog) that translate, and those kept: a rule
 * that reads a pick no single `ChoiceSet` over owned items declares, and a `ChoiceSet` over owned items whose flag another
 * `ChoiceSet` of the entry shares (ADR-0075), are kept too.
 */
function partition(
  entry: ContentId,
  prepared: ReadonlyArray<PreparedRule>,
  standing: ReadonlyArray<RuleElement | undefined>,
): Pick<RuleTranslation, 'rules' | 'untranslated'> {
  const declared = ownedFlagsOnce(standing);
  const rules: Array<RuleElement> = [];
  const untranslated: Array<UntranslatedRule> = [];

  for (const [index, { raw }] of prepared.entries()) {
    const element = standing[index];

    if (element !== undefined && !danglingPick(element, declared) && !ambiguousOwned(element, declared)) {
      rules.push(element);
    } else {
      untranslated.push({ entry, key: keyOf(raw), raw });
    }
  }

  return { rules, untranslated };
}

/**
 * What `prepared` came to, its elements `parsed` the same way: the ones that translate, and those kept for the backlog.
 * A pick whose reader (an element that reads it) stays in the backlog is not offered: the `ChoiceSet` stays with that
 * reader, and so do the grants and selectors that follow it, so the player is never asked what changes nothing.
 */
function settle(
  entry: ContentId,
  prepared: ReadonlyArray<PreparedRule>,
  parsed: ReadonlyArray<Parsed>,
): Pick<RuleTranslation, 'rules' | 'untranslated'> {
  const reads = (flag: string): boolean =>
    parsed.some(
      (element) =>
        element.success &&
        (JSON.stringify(element.data).includes(`"choice":"${flag}"`) || pickedFlagsIn(element.data).includes(flag)),
    );

  const kept = prepared.map(({ plain }, index) => {
    const element = parsed[index];

    return element?.success === true && !isUnread(element.data, plain, reads);
  });

  const stranded = strandedFlags(prepared, kept);

  const standing = prepared.map((_prepared, index) => {
    const element = parsed[index];

    return kept[index] === true && element?.success === true && !isStranded(element.data, stranded)
      ? element.data
      : undefined;
  });

  return partition(entry, prepared, standing);
}

export function translateRules(entry: ContentId, raws: ReadonlyArray<unknown>, context: RuleContext): RuleTranslation {
  const unresolved: Array<UnresolvedKey> = [];
  const references = context.references ?? NO_REFERENCES;
  const pools = context.pools ?? NO_POOLS;
  const { kept, dropped } = withoutDropped(entry, raws, pools);
  const listed = kept.map((raw) => withFlatPicks(withPooledChoices(raw, pools), pools));
  const granted = withChoiceObjects(withFormSpeedBrackets(withGrantedItems(listed, references)));
  const owned = ownedFlagsOf(granted);
  const suboptioned = suboptionOptionsOf(granted);

  const prepared = withChoiceValues(withSkillPathChoices(granted), context.values.item).map((raw) => {
    const rule = prepareRule(raw, context, { unresolved, owned, entry, suboptioned });

    // The backlog keeps a ChoiceSet over a pool as Foundry wrote it, not as the pool listed it.
    return { raw: withPoolPath(rule.raw, kept, pools), plain: rule.plain, chosen: rule.chosen };
  });

  const declared = declaredFlags(prepared);

  const parsed = prepared.map(({ chosen }) =>
    RuleElement.safeParse(withChoiceGrant(withPreselectedPicks(chosen, declared), references, declared)),
  );

  return {
    ...settle(entry, prepared, parsed),
    dropped,
    unresolvedText: unresolved.map(({ key, reason }) => ({ entry, key, reason })),
  };
}
