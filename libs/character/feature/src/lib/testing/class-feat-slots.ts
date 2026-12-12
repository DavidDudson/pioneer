import { playerCoreClassId } from '@pioneer/character/domain/testing';
import type { PlayerCoreClass } from '@pioneer/character/domain/testing';
import { specPacks } from '@pioneer/rules/catalog/spec-packs';
import { RuleElementKey } from '@pioneer/rules/rule-elements';
import type { RuleElement } from '@pioneer/rules/rule-elements';
import type { ContentId } from '@pioneer/rules/sdk';

function isChoiceSet(rule: RuleElement, flag: string): boolean {
  return rule.key === RuleElementKey.ChoiceSet && rule.flag === flag;
}

/**
 * The slot key of the `ChoiceSet` flagged `flag` on the committed entry `id`, so a re-import that shifts an entry's
 * rule indices does not break the specs that name a slot.
 */
export async function choiceSlotKey(id: ContentId, flag: string): Promise<string> {
  const contents = await Promise.all(specPacks.map(async (pack) => pack.load()));
  const rules = contents.flatMap(({ entries }) => entries).find((entry) => entry.id === id)?.rules ?? [];
  const index = rules.findIndex((rule) => isChoiceSet(rule, flag));

  if (index === -1) {
    throw new Error(`${id} has no ChoiceSet flagged ${flag}`);
  }

  return `${id}:${index}`;
}

/** The slot key of the Player Core `className` class feat slot at `level`. */
export async function classFeatSlotKey(className: PlayerCoreClass, level: number): Promise<string> {
  return choiceSlotKey(playerCoreClassId(className), `class-feat-${level}`);
}
