import { computed, inject, Injectable, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { initiativeRoll, PlayCommandField } from '@pioneer/character/domain';
import type { RollAs, RollSetup } from '@pioneer/character/domain';
import { LocaleFormat } from '@pioneer/frontier';
import { keptRoll, presentRoll, RANDOM_SOURCE, RollPresenter, rollView, withDegree, withSave } from '@pioneer/play/ui';
import type { RollView } from '@pioneer/play/ui';
import { NO_FORTUNE, parseDiceExpression, rollWithFortune } from '@pioneer/rules/dice';
import type { DiceExpression, FortunedRoll } from '@pioneer/rules/dice';
import type { RollContext, RuleId, StatisticValue } from '@pioneer/rules/engine';
import type { ToggleSlot } from '@pioneer/rules/grants';
import type { CheckNode, Dc, DegreeOfSuccess, Selector, Slug, Trait } from '@pioneer/rules/sdk';
import { STATISTIC_ROLLER } from '@pioneer/rules/ui';
import type { ConditionWords, RollableStatistic, StatisticRoller } from '@pioneer/rules/ui';
import type { MessageDescriptor } from '@pioneer/shared/kernel';

import { PlayStore } from '../data/play-store';
import { basicSaveDegree, savedDamage } from './sheet-basic-save';
import { describeSaveError } from './sheet-field';
import { rolledDegree } from './sheet-roll-degree';
import { SheetRollHistory } from './sheet-roll-history/sheet-roll-history';
import { rollReasons } from './sheet-roll-reasons';
import type { CheckSetup } from './sheet-roll-reasons';
import { checkContext, checkText, sheetRollSetup } from './sheet-roll-setup';
import { switched } from './sheet-roll-types';
import type { Against, CheckRoll, PendingCheck, RolledCheck } from './sheet-roll-types';
import { endSpentEffects, rollCheck } from './sheet-spent-effects';
import { SheetState } from './sheet-state';

/** The last check rolled from the sheet, as the roll card shows it. */
export interface LastRoll {
  readonly name: string;
  readonly statistic: StatisticValue | undefined;
  readonly view: RollView;
}

/**
 * Rolls checks for the sheet (#339, #340): a statistic's total from the engine's breakdown, added to one d20 and rolled
 * with the browser's random source. A check rolls at once with the situations claimed for it on the sheet (#537) and the
 * `RollOption` toggles as they stand; `setUp` instead holds it in `setup` for the player to review, and the total
 * follows what they pick. Keeps the last roll, with the toggles it was made with, for the card in the header. Provided
 * per sheet, and standing in for the `STATISTIC_ROLLER` the statistics rows look for. A required substitution stands in
 * for the die; the rest of fortune and misfortune comes with #341.
 */
@Injectable()
export class SheetRolls implements StatisticRoller {
  readonly #random = inject(RANDOM_SOURCE);
  readonly #presenter = inject(RollPresenter);
  readonly #state = inject(SheetState);
  readonly #play = inject(PlayStore);
  readonly #history = inject(SheetRollHistory);
  readonly #i18n = inject(TranslocoService);
  readonly #format = inject(LocaleFormat);
  readonly #rolled = signal<RolledCheck | undefined>(undefined);
  readonly #pending = signal<PendingCheck | undefined>(undefined);
  #count = 0;
  /** The degree of the last basic save rolled; the next damage rolled follows it, then it is let go. */
  #save: DegreeOfSuccess | undefined;

  /** The DC the last roll is compared with; unset until one is typed. A new roll keeps it. */
  public readonly dc = signal<Dc | undefined>(undefined);

  /** Why the last toggle was not saved; unset while it was. */
  public readonly saveError = signal<MessageDescriptor | undefined>(undefined);

  /** The DC the card compares the last roll with: the one its check in text asked for, else the typed one. */
  public readonly cardDc = computed((): Dc | undefined => this.#rolled()?.dc ?? this.dc());

  /** The last roll with its degree against the DC, when one is set. */
  public readonly last = computed((): LastRoll | undefined => {
    const rolled = this.#rolled();

    if (rolled === undefined) {
      return undefined;
    }

    const dc = this.cardDc();
    const degree = rolled.statistic === undefined ? undefined : rolledDegree(rolled.roll, dc);
    const { id, name, statistic, expression, roll, reasons, check, damage } = rolled;

    return { name, statistic, view: rollView(id, { expression, roll, degree, damage, reasons, check }) };
  });

  /**
   * The check being set up, with its statistic as the choices so far leave it; unset when none is, or while the
   * content loads.
   */
  public readonly setup = computed((): CheckSetup | undefined => {
    const pending = this.#pending();
    const registry = this.#state.engine();
    const character = this.#state.character();

    if (pending === undefined || registry === undefined || character === undefined) {
      return undefined;
    }

    const { name, selector, chosen, as, against, applied, finisher } = pending;
    const named = against.size > 0 || applied.size > 0 || finisher !== undefined;
    const context = named ? { traits: [...against], applied: [...applied], finisher } : undefined;
    const offered = sheetRollSetup(registry, character, { selector, chosen, as, context });

    return offered === undefined ? undefined : { ...offered, name, selector, chosen, as, against, applied, finisher };
  });

  /**
   * Rolls the check at once with the situations claimed for it on the sheet and the `RollOption` toggles as they
   * stand, then lets the claims go: they last for one roll.
   */
  public roll(rollable: RollableStatistic): void {
    this.rollAgainst(rollable, undefined);
  }

  /** Rolls the check like `roll`; the card compares it to `dc` (a check in text gives its own) until one is typed. */
  public rollAgainst({ name, statistic }: RollableStatistic, dc: Dc | undefined, check?: CheckNode): void {
    const { selector } = statistic;
    const chosen = this.#state.claims().get(selector) ?? new Set<RuleId>();
    const offered = this.#offered(selector, chosen, { context: checkContext(check) });
    this.saveError.set(undefined);
    this.#state.release(selector);

    if (offered === undefined) {
      this.#finish({ name, statistic, reasons: [], dc, check });

      return;
    }

    const reasons = this.#reasons({ ...offered, name, selector, chosen, against: new Set(), applied: new Set() });
    this.#finish({ name, statistic: offered.statistic, reasons, dc, check });
  }

  /**
   * Rolls damage or healing named in text: no statistic and no DC. Right after a basic save the damage follows its
   * degree (none, half rounded down, full, double); the save is let go either way, so it never scales a later roll.
   */
  public rollDamage(name: string, expression: DiceExpression, reasons: ReadonlyArray<string> = []): void {
    const save = this.#save;
    this.#save = undefined;
    this.#cast(name, expression, (roll) => ({ dc: undefined, damage: savedDamage(roll, save), reasons }));
  }

  /** Rolls a flat check, one d20 plus `modifier` with no statistic behind it; the card compares it to the typed DC. */
  public rollFlat(name: string, modifier: number, reasons: ReadonlyArray<string> = []): void {
    const outcome = parseDiceExpression(checkText(modifier));

    if (outcome.ok) {
      this.#save = undefined;
      this.#cast(name, outcome.expression, () => ({ dc: this.dc(), reasons }));
    }
  }

  /** Types the DC the card compares the last roll with; it replaces the one a check in text asked for. */
  public typeDc(dc: Dc | undefined): void {
    this.dc.set(dc);
    this.#rolled.update((rolled) => (rolled === undefined ? rolled : { ...rolled, dc: undefined }));
  }

  /**
   * Types the DC on the card of the roll shown, and keeps it with that roll in the history. Other callers set a DC
   * ahead of a roll with `typeDc`, which must not rewrite the roll before.
   */
  public editDc(dc: Dc | undefined): void {
    this.typeDc(dc);
    this.#history.reviseNewest((entry) =>
      entry.statistic === undefined ? entry : { ...entry, dc, degree: rolledDegree(entry.roll, dc) },
    );
  }

  /** Sets the check up for the player to review: the situations claimed so far are chosen, and more can be. */
  public setUp({ name, statistic }: RollableStatistic): void {
    const { selector } = statistic;
    this.saveError.set(undefined);
    this.#pending.set({
      name,
      selector,
      chosen: new Set(this.#state.claims().get(selector)),
      against: new Set(),
      applied: new Set(),
    });
  }

  /**
   * Rolls initiative with `selector` at once (#506): the statistic derived as an initiative check, so the modifiers
   * aimed at initiative and the options an initiative roll supplies count, with the situations claimed for the
   * statistic. The roll is kept in the roll history and as the last roll; nothing about initiative is play state.
   */
  public rollInitiative(name: string, selector: Selector): void {
    const as = initiativeRoll(selector);
    const chosen = this.#state.claims().get(selector) ?? new Set<RuleId>();
    const offered = this.#offered(selector, chosen, { as });
    this.saveError.set(undefined);
    this.#state.release(selector);

    if (offered !== undefined) {
      const reasons = this.#reasons({ ...offered, name, selector, chosen, as, against: new Set(), applied: new Set() });
      this.#finish({ name, statistic: offered.statistic, reasons, dc: undefined });
    }
  }

  /** Claims the situation of a conditional line for the next roll of `selector`, or lets it go. */
  public claim(selector: Selector, rule: RuleId, on: boolean): void {
    this.#state.claim(selector, rule, on);
  }

  /** Counts a situation for the check being set up, or stops counting it. */
  public choose(line: RuleId, on: boolean): void {
    this.#pending.update((pending) => pending && { ...pending, chosen: switched(pending.chosen, line, on) });
  }

  /** Says the check being set up is made against a source with `trait`, or no longer is. */
  public against(trait: Trait, on: boolean): void {
    this.#pending.update((pending) => pending && { ...pending, against: switched(pending.against, trait, on) });
  }

  /** Says the cast being set up applies the spellshape `slug`, or no longer does. */
  public applyCastFeat(slug: Slug, on: boolean): void {
    this.#pending.update((pending) => pending && { ...pending, applied: switched(pending.applied, slug, on) });
  }

  /** Says the Strike being set up is made as a finisher of kind `slug`; none lets it go. */
  public finishWith(slug: Slug | undefined): void {
    this.#pending.update((pending) => pending && { ...pending, finisher: slug });
  }

  /** Sets a `RollOption` toggle on the character, who keeps it from roll to roll. */
  public async toggle(slot: ToggleSlot, on: boolean): Promise<void> {
    this.saveError.set(undefined);
    const state = slot.suboption === undefined ? { on } : { on, suboption: slot.suboption };

    try {
      await this.#play.send({ field: PlayCommandField.SetToggle, toggle: slot.key, state });
    } catch (error: unknown) {
      const failure = error instanceof Error ? error : new Error(String(error));
      this.saveError.set(describeSaveError(failure));
    }
  }

  /** Rolls the check being set up with the choices made, and keeps them with the result. */
  public rollSetUp(): void {
    const setup = this.setup();

    if (setup === undefined) {
      return;
    }

    this.#pending.set(undefined);
    this.#state.release(setup.selector);
    this.#finish({ name: setup.name, statistic: setup.statistic, reasons: this.#reasons(setup), dc: undefined });
  }

  /** Drops the check being set up without rolling it. */
  public cancel(): void {
    this.#pending.set(undefined);
  }

  /** What rolling `selector` offers with `chosen` claimed; undefined while the content loads or it has no value. */
  #offered(
    selector: Selector,
    chosen: ReadonlySet<RuleId>,
    { as, context }: { readonly as?: RollAs; readonly context?: RollContext | undefined } = {},
  ): RollSetup | undefined {
    const registry = this.#state.engine();
    const character = this.#state.character();

    return registry === undefined || character === undefined
      ? undefined
      : sheetRollSetup(registry, character, { selector, chosen, as, context });
  }

  #reasons(setup: CheckSetup): ReadonlyArray<string> {
    return rollReasons(setup, this.#words(), (trait) =>
      this.#i18n.translate('character.sheet.roll.against', { trait }),
    );
  }

  #words(): ConditionWords {
    return { i18n: this.#i18n, format: this.#format, names: { entries: this.#state.picks.entryNames() } };
  }
  /** Rolls `expression` for a roll with no statistic behind it, keeps it as the last roll and shows it on the stage. */
  #cast(name: string, expression: DiceExpression, against: (roll: FortunedRoll) => Against): void {
    this.saveError.set(undefined);
    this.#count += 1;
    const roll = rollWithFortune(expression, NO_FORTUNE, this.#random);
    const placed = against(roll);
    const { damage, reasons = [] } = placed;
    this.#rolled.set({
      id: this.#count,
      name,
      statistic: undefined,
      expression,
      roll,
      reasons,
      dc: undefined,
      damage,
    });
    this.#history.append({ name, expression, roll, reasons, damage });
    this.#present(name, roll, placed);
  }
  #finish({ name, statistic, reasons, dc, check }: CheckRoll): void {
    const outcome = parseDiceExpression(checkText(statistic.total));

    if (!outcome.ok) {
      return;
    }

    this.#count += 1;
    const roll = rollCheck(outcome.expression, this.#random, statistic.rollEffects);
    this.#rolled.set({ id: this.#count, name, statistic, expression: outcome.expression, roll, reasons, dc, check });
    const cardDc = this.cardDc();
    this.#history.append({
      name,
      statistic,
      check,
      expression: outcome.expression,
      roll,
      reasons,
      dc: cardDc,
      degree: rolledDegree(roll, cardDc),
    });
    // A new check drops the save before it; only a basic save with a degree links the damage rolled next.
    this.#save = basicSaveDegree(roll, cardDc, check);
    this.#present(name, roll, { dc: cardDc, check });
    // oxlint-disable-next-line typescript/no-floating-promises -- endSpentEffects reports its own failure, so it never rejects
    endSpentEffects(
      this.#play,
      { effects: this.#state.character()?.document.play.effects, rollEffects: statistic.rollEffects },
      this.saveError,
    );
  }

  /**
   * Shows the roll on the stage; a check also names its degree and what it does (`against` is what it was rolled for),
   * and damage a basic save scaled shows what was taken beside what the dice came to.
   */
  #present(name: string, roll: FortunedRoll, against: Against): void {
    const counted = keptRoll(roll);

    if (counted === undefined) {
      return;
    }

    const rolled = presentRoll(this.#count, name, counted);
    const shown = against.damage === undefined ? rolled : withSave(rolled, against.damage);
    const degree = rolledDegree(roll, against.dc);
    this.#presenter.present(degree === undefined ? shown : withDegree(shown, degree.degree, against.check));
  }
}

/** Provides the sheet's rolls under both names: the service the header reads, and the roller statistics look for. */
export const SHEET_ROLLS_PROVIDERS = [SheetRolls, { provide: STATISTIC_ROLLER, useExisting: SheetRolls }];
