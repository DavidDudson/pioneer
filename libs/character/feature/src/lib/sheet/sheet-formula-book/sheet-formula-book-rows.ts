import {
  CORE_FORMULA_GRANTS,
  formulaPrice,
  FormulaSource,
  isStartingFormula,
  itemContent,
} from '@pioneer/character/domain';
import type { Character, FormulaEntry } from '@pioneer/character/domain';
import type { SelectOption } from '@pioneer/frontier';
import type { ContentRegistry } from '@pioneer/rules/rule-elements';
import { ContentKind } from '@pioneer/rules/sdk';
import type { ContentId, CopperValue } from '@pioneer/rules/sdk';

/** Each source's label. */
export const SOURCE_MESSAGES: Readonly<Record<FormulaSource, string>> = {
  [FormulaSource.Feat]: 'character.sheet.formulaBook.source.feat',
  [FormulaSource.Book]: 'character.sheet.formulaBook.source.book',
  [FormulaSource.Purchase]: 'character.sheet.formulaBook.source.purchase',
  [FormulaSource.Manual]: 'character.sheet.formulaBook.source.manual',
};

/** One formula as the sheet lists it: the item's name, where the formula came from and whether it is archived. */
export interface FormulaRow {
  readonly item: FormulaEntry['item'];
  readonly name: string;
  readonly source: FormulaSource;
  /** The name of the feat that taught it, for a formula from a feat whose entry a loaded pack has. */
  readonly feat: string | undefined;
  readonly archived: boolean;
}

/** The name of the feat `feat`, when a loaded pack has it. */
function featName(registry: ContentRegistry | undefined, feat: ContentId): string | undefined {
  return registry?.packs
    .flatMap((pack) => pack.otherEntries)
    .find((entry) => entry.kind === ContentKind.Feat && entry.id === feat)?.name;
}

/** The book's formulas by item name, the item's id when no loaded pack has it. */
export function formulaRows(character: Character, registry: ContentRegistry | undefined): ReadonlyArray<FormulaRow> {
  const items = registry === undefined ? undefined : itemContent(registry);

  return character.document.build.formulas
    .map(({ item, source, feat, archived }) => ({
      item,
      name: items?.get(item)?.name ?? item,
      source,
      feat: feat === undefined ? undefined : featName(registry, feat),
      archived,
    }))
    .toSorted((left, right) => left.name.localeCompare(right.name));
}

/** The items a formula can still be added for: every loaded item the book lacks. */
export function formulaOptions(character: Character, registry: ContentRegistry): ReadonlyArray<SelectOption<string>> {
  const known = new Set(character.document.build.formulas.map(({ item }) => item));

  return [...itemContent(registry).values()].flatMap((entry) =>
    known.has(entry.id) ? [] : [{ value: entry.id, label: entry.name }],
  );
}

/** What a formula for `itemId` costs, in copper; undefined for an item no loaded pack has or past the price table. */
export function formulaCostOf(registry: ContentRegistry, itemId: string): CopperValue | undefined {
  const entry = [...itemContent(registry).values()].find(({ id }) => id === itemId);

  return entry === undefined ? undefined : formulaPrice(entry.level);
}

/** The items the basic crafter's book gives that the character's book lacks. */
export function startingItems(character: Character, registry: ContentRegistry | undefined): ReadonlyArray<ContentId> {
  const known = new Set(character.document.build.formulas.map(({ item }) => item));

  return registry === undefined
    ? []
    : [...itemContent(registry).values()].flatMap((entry) =>
        known.has(entry.id) || !isStartingFormula(CORE_FORMULA_GRANTS, entry) ? [] : [entry.id],
      );
}
