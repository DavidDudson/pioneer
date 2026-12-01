import { isChoiceRef, RuleSlug } from '@pioneer/rules/sdk';
import type { ChoiceValue, GrantItemElement, OriginHop } from '@pioneer/rules/sdk';
import { message } from '@pioneer/shared/kernel';

import type { EntryAt, EntryChoices } from './choices';
import type { GrantError } from './grant-entry';
import { GrantsMessage } from './messages';

/**
 * What a `GrantItem`'s `choices` fix for the `ChoiceSet`s of the entry it grants: `answers` by flag, undefined while a
 * pick the grant reads is still to make; `errors` for a read of a flag no `ChoiceSet` of the granting entry has.
 */
export interface Preselection {
  readonly answers: ReadonlyMap<RuleSlug, ChoiceValue> | undefined;
  readonly errors: ReadonlyArray<GrantError>;
}

/**
 * The answers `element`, at `hop` on the entry at `at`, fixes: its listed values, and for `{ choice }` the pick of the
 * entry's own `ChoiceSet` of that flag, which the grant waits for.
 */
export function preselectedChoices(
  at: EntryAt,
  { element, hop }: { readonly element: GrantItemElement; readonly hop: OriginHop },
  choices: EntryChoices,
): Preselection {
  const answers = new Map<RuleSlug, ChoiceValue>();

  for (const [flag, answer] of Object.entries(element.choices ?? {})) {
    const pick = isChoiceRef(answer) ? choices.picks.get(answer.choice)?.value : answer;

    if (pick === undefined && isChoiceRef(answer)) {
      const error = message(GrantsMessage.UnknownChoice, { entry: at.entry.name, flag: answer.choice });
      const errors = choices.flags.has(answer.choice) ? [] : [{ error, hops: [...at.hops, hop] }];

      return { answers: undefined, errors };
    }

    if (pick !== undefined) {
      answers.set(RuleSlug.parse(flag), pick);
    }
  }

  return { answers, errors: [] };
}
