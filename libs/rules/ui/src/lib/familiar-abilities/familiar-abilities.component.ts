import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  AsyncButton,
  Badge,
  BadgeTone,
  Disclosure,
  EmptyState,
  EmptyStateTitle,
  Heading,
  HeadingLevel,
  injectTranslate,
  List,
  ListItem,
  LocaleFormat,
  Stack,
  Text,
} from '@pioneer/frontier';
import { FamiliarAbilityType } from '@pioneer/rules/sdk';
import type { ContentId } from '@pioneer/rules/sdk';

import { ActionRecharge } from '../actions/action-recharge.component';
import { FAMILIAR_SENSE_MESSAGES } from '../familiar-card/familiar-card';
import { RichTextView } from '../rich-text/rich-text.component';
import { SourceLineView } from '../source-line/source-line.component';
import type { FamiliarAbilityView } from './familiar-abilities';

/** Message keys the list renders with, spelled out so the key check sees them. */
const AbilitiesMessage = {
  Heading: 'rules.familiar.abilities.heading',
  Empty: 'rules.familiar.abilities.empty',
  Use: 'rules.familiar.abilities.use',
  Uses: 'rules.familiar.abilities.uses',
  Spent: 'rules.familiar.abilities.spent',
  From: 'rules.familiar.abilities.from',
  Delivers: 'rules.familiar.abilities.delivers',
  Shares: 'rules.familiar.abilities.shares',
  SharesNone: 'rules.familiar.abilities.sharesNone',
} as const;

/** The word for each kind of ability. */
const TYPE_MESSAGES = {
  [FamiliarAbilityType.Familiar]: 'rules.familiar.abilities.type.familiar',
  [FamiliarAbilityType.Master]: 'rules.familiar.abilities.type.master',
} as const satisfies Record<FamiliarAbilityType, string>;

/** A message in the active language: a key and the values its placeholders take. */
type Translate = (key: string, params?: Readonly<Record<string, string | number>>) => string;

/** What the ability does through the familiar, said in the active locale; empty for one that does neither. */
function throughLines(
  { through, source }: FamiliarAbilityView,
  translate: Translate,
  list: (items: ReadonlyArray<string>) => string,
): ReadonlyArray<string> {
  if (through === undefined) {
    return [];
  }

  if (through.kind === 'delivery') {
    return [translate(AbilitiesMessage.Delivers, { name: source ?? '' })];
  }

  const name = source ?? '';

  return through.senses.length === 0
    ? [translate(AbilitiesMessage.SharesNone, { name })]
    : [
        translate(AbilitiesMessage.Shares, {
          name,
          senses: list(through.senses.map((sense) => translate(FAMILIAR_SENSE_MESSAGES[sense]))),
        }),
      ];
}

/**
 * The familiar's abilities of the day, familiar abilities and master abilities together. Each opens in place to its rules
 * text and source; one with a frequency shows what is left of its uses, a Use button, and when a spent one can be used
 * again. The sheet picks the abilities and spends the uses.
 *
 * Presentational (ADR-0028): it takes the views and a function that spends a use.
 *
 * ```html
 * <pio-familiar-abilities [abilities]="abilities()" [spend]="spend" />
 * ```
 */
@Component({
  selector: 'pio-familiar-abilities',
  imports: [
    ActionRecharge,
    AsyncButton,
    Badge,
    Disclosure,
    EmptyState,
    EmptyStateTitle,
    Heading,
    List,
    ListItem,
    RichTextView,
    SourceLineView,
    Stack,
    Text,
    TranslocoPipe,
  ],
  templateUrl: './familiar-abilities.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FamiliarAbilities {
  public readonly abilities = input.required<ReadonlyArray<FamiliarAbilityView>>();
  /** Spends one use, by the key the ability's uses carry. */
  public readonly spend = input.required<(use: string) => Promise<void>>();
  /** The level of the list's heading. */
  public readonly headingLevel = input<HeadingLevel>(HeadingLevel.Four);

  readonly #translate = injectTranslate();
  readonly #format = inject(LocaleFormat);

  protected readonly Message = AbilitiesMessage;
  protected readonly typeMessages = TYPE_MESSAGES;
  protected readonly tone = BadgeTone.Neutral;

  /** The lines under each ability's text, by id: what gives it to the sheet and what it does through the familiar. */
  protected readonly captions = computed((): ReadonlyMap<ContentId, ReadonlyArray<string>> => {
    const translate = this.#translate();

    return new Map(
      this.abilities().map((ability): [ContentId, ReadonlyArray<string>] => [
        ability.id,
        [
          ...(ability.source === undefined ? [] : [translate(AbilitiesMessage.From, { source: ability.source })]),
          ...throughLines(ability, translate, (items) => this.#format.list(items)),
        ],
      ]),
    );
  });

  /** The button that spends one use of an ability. */
  protected readonly useOf =
    (key: string): (() => Promise<void>) =>
    async (): Promise<void> => {
      await this.spend()(key);
    };
}
