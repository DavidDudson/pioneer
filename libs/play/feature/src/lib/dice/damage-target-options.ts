import { computed, inject, Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { injectTranslate } from '@pioneer/frontier';
import { DAMAGE_TYPE_KEYS } from '@pioneer/play/ui';
import { DamageContext, DamageGroup, DamageType } from '@pioneer/rules/sdk';

import { categoryOf, categoryOfGroup, TargetCategory, typesOf } from './damage-target-table';
import type { DamageTargetRow } from './damage-target-table';
import { DAMAGE_ADJUSTMENT_TARGET_KEYS } from './dice-labels';

/** Each category's name, spelled out so the message check sees every key. */
const CATEGORY_KEYS: Readonly<Record<TargetCategory, string>> = {
  [TargetCategory.Group]: 'play.dice.targetCategory.group',
  [TargetCategory.Source]: 'play.dice.targetCategory.source',
  [TargetCategory.Physical]: 'play.dice.targetCategory.physical',
  [TargetCategory.Energy]: 'play.dice.targetCategory.energy',
  [TargetCategory.Other]: 'play.dice.targetCategory.other',
};

/** Choices for a target's immunities (damage types) and its weaknesses and resistances (types and groups). */
@Injectable({ providedIn: 'root' })
export class DamageTargetOptions {
  readonly #i18n = inject(TranslocoService);
  /** Ticks when the locale changes or the `play` scope finishes loading. */
  readonly #messages = injectTranslate();

  /** What a row says of its category, already translated. */
  readonly #categoryLabel = (category: TargetCategory): string => this.#i18n.translate(CATEGORY_KEYS[category]);

  public readonly types = computed((): ReadonlyArray<DamageTargetRow> => {
    this.#messages();

    return Object.values(DamageType).map((value) => ({
      value,
      label: this.#i18n.translate(DAMAGE_TYPE_KEYS[value]),
      category: categoryOf(value),
      categoryLabel: this.#categoryLabel(categoryOf(value)),
      includes: [],
    }));
  });

  public readonly targets = computed((): ReadonlyArray<DamageTargetRow> => {
    this.#messages();

    // Groups first: `physical` and `all` are the common stat-block entries.
    const groups = Object.values(DamageGroup).map((value): DamageTargetRow => ({
      value,
      label: this.#i18n.translate(DAMAGE_ADJUSTMENT_TARGET_KEYS[value]),
      category: categoryOfGroup(value),
      categoryLabel: this.#categoryLabel(categoryOfGroup(value)),
      includes: typesOf(value).map((type) => this.#i18n.translate(DAMAGE_TYPE_KEYS[type])),
    }));

    const sources = Object.values(DamageContext).map((value): DamageTargetRow => ({
      value,
      label: this.#i18n.translate(DAMAGE_ADJUSTMENT_TARGET_KEYS[value]),
      category: TargetCategory.Source,
      categoryLabel: this.#categoryLabel(TargetCategory.Source),
      includes: [],
    }));

    return [...groups, ...sources, ...this.types()];
  });
}
