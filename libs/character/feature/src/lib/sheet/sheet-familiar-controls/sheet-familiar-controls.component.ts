import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  companionPlay,
  CompanionStatus,
  ConditionCommandField,
  HIT_POINTS_EDIT_MAX,
  isConditionCommand,
  isDown,
  PlayCommandField,
  SpendCount,
  SpendId,
  SpendKind,
} from '@pioneer/character/domain';
import type { CompanionId, ConditionInstanceId, PlayCommand } from '@pioneer/character/domain';
import { AsyncButton, NumberInput, Stack, Text } from '@pioneer/frontier';
import { HitPoints } from '@pioneer/rules/sdk';
import { newId } from '@pioneer/shared/kernel';

import { injectContentRegistry } from '../../data/content-registry-query';
import { PlayStore } from '../../data/play-store';
import { ACTION_CONTENT_KINDS } from '../sheet-actions';
import { canSpendOnCompanion } from '../sheet-command';
import { CONDITION_CONTENT_KINDS, conditionOptions, conditionViews } from '../sheet-conditions';
import type { ConditionOption, ConditionView } from '../sheet-conditions';
import { SheetConditionAdd } from '../sheet-conditions/sheet-condition-add.component';
import { commandActionId, supportActionId } from '../sheet-familiar';
import { describeSaveError } from '../sheet-field';

/** Whose controls these are: each kind names its Hit Points, Command and conditions in its own words. */
export const CompanionControlsKind = { Familiar: 'familiar', Companion: 'companion' } as const;

export type CompanionControlsKind = (typeof CompanionControlsKind)[keyof typeof CompanionControlsKind];

/** The words of each kind, spelled out so the key check sees them. */
const CONTROLS_MESSAGES = {
  [CompanionControlsKind.Familiar]: {
    amount: 'character.sheet.familiar.amount',
    command: 'character.sheet.familiar.command',
    commanded: 'character.sheet.familiar.commanded',
    supporting: 'character.sheet.familiar.supporting',
    noConditions: 'character.sheet.familiar.noConditions',
  },
  [CompanionControlsKind.Companion]: {
    amount: 'character.sheet.companion.amount',
    command: 'character.sheet.companion.command',
    commanded: 'character.sheet.companion.commanded',
    supporting: 'character.sheet.companion.supporting',
    noConditions: 'character.sheet.companion.noConditions',
  },
} as const;

/** Command an Animal and Support each cost one action. */
const ONE_ACTION = { kind: SpendKind.Actions, count: SpendCount.parse(1) } as const;

/**
 * What a player does for a familiar or an animal companion in play: damage and heal it, give it conditions and take them off, and spend an
 * action to Command it. Its Hit Points and conditions are its own, never its master's (ADR-0079).
 */
@Component({
  selector: 'pio-sheet-familiar-controls',
  imports: [AsyncButton, NumberInput, SheetConditionAdd, Stack, Text, TranslocoPipe],
  templateUrl: './sheet-familiar-controls.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SheetFamiliarControls {
  public readonly companion = input.required<CompanionId>();
  /** Whose controls these are; a familiar's by default. */
  public readonly kind = input<CompanionControlsKind>(CompanionControlsKind.Familiar);
  /** What it is called, so each control names the animal it acts on; unused for a familiar, which is alone. */
  public readonly name = input<string>('');
  /** The most Hit Points it has, derived from its master. */
  public readonly maxHitPoints = input.required<HitPoints>();

  readonly #play = inject(PlayStore);
  readonly #i18n = inject(TranslocoService);
  readonly #registry = injectContentRegistry([...ACTION_CONTENT_KINDS, ...CONDITION_CONTENT_KINDS]);

  protected readonly messages = computed(() => CONTROLS_MESSAGES[this.kind()]);
  protected readonly amountMax = HIT_POINTS_EDIT_MAX;
  protected readonly amount = signal(0);
  protected readonly complete = signal(true);
  protected readonly busy = signal(false);

  readonly #entry = computed(() => companionPlay(this.#play.play.data()?.play.companions ?? {}, this.companion()));

  protected readonly options = computed((): ReadonlyArray<ConditionOption> => {
    const registry = this.#registry.data();

    return registry === undefined ? [] : conditionOptions(registry);
  });

  protected readonly conditions = computed((): ReadonlyArray<ConditionView> => {
    const registry = this.#registry.data();

    return registry === undefined ? [] : conditionViews(registry, this.#entry().conditions);
  });

  /** Whether the familiar was commanded this turn, and so has its 2 actions. */
  protected readonly commanded = computed((): boolean => this.#entry().commanded);

  /** Whether the master used Support this turn: the benefit lasts until its next turn, and it cannot also Command. */
  protected readonly supporting = computed((): boolean => this.#entry().supported);

  /** A Command is spent during a turn, on a familiar that is with its master and not yet commanded. */
  protected readonly canCommand = computed((): boolean => {
    const registry = this.#registry.data();
    const turn = this.#play.play.data()?.play.turn;

    return canSpendOnCompanion({
      hasAction: registry !== undefined && commandActionId(registry) !== undefined,
      phase: turn?.phase,
      status: this.#entry().status,
      commanded: this.commanded() || this.supporting(),
      busy: this.busy(),
    });
  });

  /** Whether the content holds Support, so the button shows: a familiar has none. */
  protected readonly supportable = computed((): boolean => {
    const registry = this.#registry.data();

    return (
      this.kind() === CompanionControlsKind.Companion &&
      registry !== undefined &&
      supportActionId(registry) !== undefined
    );
  });

  protected readonly canSupport = computed((): boolean =>
    canSpendOnCompanion({
      hasAction: this.supportable(),
      phase: this.#play.play.data()?.play.turn?.phase,
      status: this.#entry().status,
      commanded: this.commanded() || this.supporting(),
      busy: this.busy(),
    }),
  );

  protected readonly ready = computed((): boolean => this.complete() && !this.busy());

  protected readonly damage = async (): Promise<void> => {
    const taken = HitPoints.parse(Math.min(this.maxHitPoints(), this.#entry().damage + this.amount()));
    await this.#send({ field: PlayCommandField.SetCompanionDamage, companion: this.companion(), damage: taken });

    if (isDown(taken, this.maxHitPoints())) {
      await this.#send({
        field: PlayCommandField.SetCompanionStatus,
        companion: this.companion(),
        status: CompanionStatus.Dead,
      });
    }
  };

  protected readonly heal = async (): Promise<void> => {
    const taken = Math.max(0, this.#entry().damage - this.amount());
    await this.#send({
      field: PlayCommandField.SetCompanionDamage,
      companion: this.companion(),
      damage: HitPoints.parse(taken),
    });
  };

  protected readonly setTemp = async (): Promise<void> =>
    this.#send({
      field: PlayCommandField.SetCompanionTempHp,
      companion: this.companion(),
      temp: HitPoints.parse(this.amount()),
    });

  protected readonly command = async (): Promise<void> => {
    const registry = this.#registry.data();
    const action = registry === undefined ? undefined : commandActionId(registry);

    if (action === undefined) {
      return;
    }

    await this.#send({ field: PlayCommandField.SpendAction, id: SpendId.parse(newId()), action, cost: ONE_ACTION });
    await this.#send({
      field: PlayCommandField.SetCompanionCommanded,
      companion: this.companion(),
      commanded: true,
    });
  };

  protected readonly support = async (): Promise<void> => {
    const registry = this.#registry.data();
    const action = registry === undefined ? undefined : supportActionId(registry);

    if (action !== undefined) {
      await this.#send({ field: PlayCommandField.SpendAction, id: SpendId.parse(newId()), action, cost: ONE_ACTION });
      await this.#send({
        field: PlayCommandField.SetCompanionSupported,
        companion: this.companion(),
        supported: true,
      });
    }
  };

  /** Puts a condition on the familiar: the picker's edit of the master's conditions, made the familiar's. */
  protected readonly sendCondition = async (command: PlayCommand): Promise<void> => {
    if (isConditionCommand(command)) {
      await this.#send({ field: PlayCommandField.CompanionCondition, companion: this.companion(), change: command });
    }
  };

  protected readonly remove = (id: ConditionInstanceId) => async (): Promise<void> =>
    this.#send({
      field: PlayCommandField.CompanionCondition,
      companion: this.companion(),
      change: { field: ConditionCommandField.RemoveCondition, id },
    });

  protected readonly describeError = (error: Error): string => {
    const { key, params } = describeSaveError(error);

    return this.#i18n.translate(key, params);
  };

  async #send(command: PlayCommand): Promise<void> {
    this.busy.set(true);

    try {
      await this.#play.send(command);
    } finally {
      this.busy.set(false);
    }
  }
}
