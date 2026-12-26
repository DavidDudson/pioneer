import {
  characterSlots,
  needsAccess,
  preparedReads,
  preparedSlots,
  signatureSlots,
  SlotStatus,
  SlotSubjectKind,
} from '@pioneer/character/domain';
import type { CharacterSlot, Generated, PreparedSlot, SlotContent, SpellOption } from '@pioneer/character/domain';
import { SlotRank } from '@pioneer/rules/rule-elements';

export const CASTERS = ['Bard', 'Cleric', 'Druid', 'Sorcerer', 'Wizard'] as const;

/** A cleric's deity gives it spells outside its tradition, and a deity is no part of Player Core. */
export const DEITY_CLASSES = new Set<string>(['Cleric']);

/** Whether `slot` is one of the spell slots a character fills: a hidden one is a pick kept for a slot it no longer has. */
export function isSpellSlot(slot: CharacterSlot): boolean {
  return (
    slot.status !== SlotStatus.Hidden &&
    (slot.subject.kind === SlotSubjectKind.Spell || slot.subject.kind === SlotSubjectKind.Signature)
  );
}

/** The spell slots of a generated character that aren't filled. */
export function openSpellSlots(result: Generated, from: SlotContent): ReadonlyArray<string> {
  return characterSlots(result.character.document, from)
    .filter((slot) => isSpellSlot(slot) && slot.status !== SlotStatus.Filled)
    .map((slot) => `${slot.status} ${slot.key}`);
}

/** Whether `spell` fits a slot of `rank`: a cantrip in a cantrip slot, any other spell of that rank or lower. */
function fitsRank(spell: SpellOption, rank: PreparedSlot['rank']): boolean {
  return rank === SlotRank.Cantrip ? spell.cantrip : !spell.cantrip && spell.rank <= rank;
}

/** What the generator and the content must agree on for a prepared or repertoire pick. */
interface PickCheck {
  readonly slot: PreparedSlot;
  readonly spell: SpellOption;
  readonly className: string;
  readonly loaded: ReadonlySet<string>;
  readonly access: ReadonlySet<string>;
}

/** The ways a pick breaks the slot it is in: its pack, kind, tradition, rank and rarity. */
function pickProblems({ slot, spell, className, loaded, access }: PickCheck): ReadonlyArray<string> {
  const own = slot.pool === undefined && !slot.granted && !slot.deitySpell;

  const checks: ReadonlyArray<readonly [boolean, string]> = [
    [!loaded.has(spell.id), 'unloaded'],
    [spell.focus, 'focus spell'],
    [own && !DEITY_CLASSES.has(className) && !spell.traditions.includes(slot.tradition), 'tradition'],
    [!fitsRank(spell, slot.rank), 'rank'],
    [own && needsAccess(spell.rarity) && !access.has(spell.id), 'rarity'],
  ];

  return checks
    .values()
    .filter(([broken]) => broken)
    .map(([, problem]) => `${problem} ${slot.key}`)
    .toArray();
}

/** What is wrong with the spells a generated character holds, against the content it was generated from. */
export function spellProblems(result: Generated, from: SlotContent, className: string): ReadonlyArray<string> {
  const { document } = result.character;
  const reads = preparedReads(document, from);
  const loaded = new Set<string>(from.spells.spells.map(({ id }) => id));
  const access = new Set<string>(document.build.spellAccess);

  const prepared = preparedSlots(document, reads).flatMap((slot) =>
    slot.pick === undefined
      ? [`no pick ${slot.key}`]
      : pickProblems({ slot, spell: slot.pick, className, loaded, access }),
  );

  const signature = signatureSlots(document, reads)
    .filter((slot) => slot.pick === undefined)
    .map((slot) => `no pick ${slot.key}`);

  return [...openSpellSlots(result, from), ...prepared, ...signature];
}
