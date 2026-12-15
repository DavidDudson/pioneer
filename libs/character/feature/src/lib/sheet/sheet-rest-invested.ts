import { isInvestable, itemContent } from '@pioneer/character/domain';
import type { Character, InventoryItemId } from '@pioneer/character/domain';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';

import type { RestLine } from './sheet-rest';

/** One item daily preparations can leave invested or take off: one that works only invested, or one invested already. */
export interface RestInvestable {
  readonly id: InventoryItemId;
  readonly name: string;
  readonly invested: boolean;
}

/** The items invested or staged to be, by id: `true` invests the item, `false` takes it off. */
export type StagedInvestment = Readonly<Record<string, boolean>>;

/** The items of `character` that daily preparations can invest, in inventory order. */
export function restInvestables(character: Character, registry: ContentRegistry): ReadonlyArray<RestInvestable> {
  const content = itemContent(registry);

  return character.document.inventory.items.flatMap((item) => {
    const entry = content.get(item.item);
    const invested = item.invested === true;

    return invested || isInvestable(item, entry)
      ? [{ id: item.id, name: item.name ?? entry?.name ?? item.item, invested }]
      : [];
  });
}

/** Whether `item` is invested once `staged` is applied. */
export function investedWith(item: RestInvestable, staged: StagedInvestment): boolean {
  return staged[item.id] ?? item.invested;
}

/** The items to leave invested, as the command carries them; undefined while nothing is staged that changes one. */
export function investedPicks(
  items: ReadonlyArray<RestInvestable>,
  staged: StagedInvestment,
): Array<InventoryItemId> | undefined {
  return items.some((item) => investedWith(item, staged) !== item.invested)
    ? items.flatMap((item) => (investedWith(item, staged) ? [item.id] : []))
    : undefined;
}

/** What staging does, worded: the items that come off first, then the ones that go on. */
export function investedLines(items: ReadonlyArray<RestInvestable>, staged: StagedInvestment): ReadonlyArray<RestLine> {
  const changed = items.filter((item) => investedWith(item, staged) !== item.invested);

  const off = changed.flatMap(({ invested, name }) =>
    invested ? [{ key: 'character.sheet.rest.investedOff', params: { name } }] : [],
  );

  const on = changed.flatMap(({ invested, name }) =>
    invested ? [] : [{ key: 'character.sheet.rest.investedOn', params: { name } }],
  );

  return [...off, ...on];
}
