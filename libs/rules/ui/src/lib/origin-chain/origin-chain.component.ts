import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { DateDisplay, injectTranslate, LocaleFormat, Stack, Text } from '@pioneer/frontier';
import { OriginHopKind } from '@pioneer/rules/sdk';
import type { ContentId, EventRef, Origin, OriginHop, PackId } from '@pioneer/rules/sdk';
import type { Temporal, UserId, ValueOf } from '@pioneer/shared/kernel';

import { SourceLineView } from '../source-line/source-line.component';
import { OriginChainMessage } from './origin-chain-messages';
import { NO_ORIGIN_NAMES } from './origin-names';
import type { OriginNames } from './origin-names';

const SegmentKind = { Text: 'text', Date: 'date' } as const;

type SegmentKind = ValueOf<typeof SegmentKind>;

/** The chain as flat segments, joins included, so the template adds no whitespace of its own. */
type Segment =
  | { readonly kind: typeof SegmentKind.Text; readonly text: string }
  /** When a user set an override, shown relative to now. */
  | { readonly kind: typeof SegmentKind.Date; readonly at: Temporal.Instant };

type ConditionHop = Extract<OriginHop, { readonly kind: typeof OriginHopKind.Condition }>;

type HolderHop = Extract<
  OriginHop,
  {
    readonly kind: typeof OriginHopKind.Environment | typeof OriginHopKind.Variant | typeof OriginHopKind.Companion;
  }
>;

type OverrideHop = Extract<OriginHop, { readonly kind: typeof OriginHopKind.Override }>;

function text(value: string): Segment {
  return { kind: SegmentKind.Text, text: value };
}

/** The content entry a hop is, when it is one: a variant rule, a condition or an effect. */
function entryOf(hop: OriginHop): ContentId | undefined {
  switch (hop.kind) {
    case OriginHopKind.Variant: {
      return hop.rule;
    }

    case OriginHopKind.Condition: {
      return hop.condition;
    }

    case OriginHopKind.Effect: {
      return hop.effect;
    }

    case OriginHopKind.Environment: {
      return hop.environment;
    }

    case OriginHopKind.Companion: {
      return hop.ability;
    }

    case OriginHopKind.Choice:
    case OriginHopKind.Grant:
    case OriginHopKind.Inventory:
    case OriginHopKind.Override: {
      return undefined;
    }

    default: {
      return hop satisfies never;
    }
  }
}

/** Whether the last hop is the entry holding the rule element, so the chain names it once. */
function endsAtEntry({ hops, entry }: Origin): boolean {
  const last = hops.at(-1);

  return last !== undefined && entryOf(last) === entry;
}

/**
 * Where a line comes from (rules-engine.md, "Provenance"): its origin's hops, outermost first, each in words ("chosen
 * for class", "granted by Fighter", "Breastplate, worn", "Frightened 1, applied by Demoralize", "set by Ada 2 days
 * ago, “House rule”"), then the entry holding the rule element, as one sentence; then that entry's sources. When the
 * last hop is that entry (a variant rule, or a condition or effect on the character), it is not named twice.
 *
 * Read-only and presentational (ADR-0028): the caller passes the origin, the display names of the entries it names,
 * and the other names it resolved. A missing entry reads "an entry", a missing user reads "a user", a missing slot
 * shows its key, a missing item reads "an item", and an unknown event is left out.
 *
 * ```html
 * <pio-origin-chain [origin]="line.origin" [entryNames]="names()" [names]="originNames()" />
 * ```
 */
@Component({
  selector: 'pio-origin-chain',
  imports: [DateDisplay, SourceLineView, Stack, Text],
  templateUrl: './origin-chain.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OriginChainView {
  public readonly origin = input.required<Origin>();
  /** Display names of the entries the chain names. */
  public readonly entryNames = input<ReadonlyMap<ContentId, string>>(new Map());
  public readonly names = input<OriginNames>(NO_ORIGIN_NAMES);

  protected readonly SegmentKind = SegmentKind;
  protected readonly authors = computed((): ReadonlyMap<UserId, string> => this.names().users ?? new Map());
  protected readonly packs = computed((): ReadonlyMap<PackId, string> => this.names().packs ?? new Map());

  readonly #i18n = inject(TranslocoService);
  readonly #format = inject(LocaleFormat);
  /** Ticks when the locale changes or the `rules` scope finishes loading. */
  readonly #messages = injectTranslate();

  protected readonly segments = computed((): ReadonlyArray<Segment> => {
    this.#messages();
    this.#format.locale();
    const origin = this.origin();
    const holder = endsAtEntry(origin) ? [] : [[text(this.#entry(origin.entry))]];
    const steps = [...origin.hops.map((hop) => this.#hop(hop)), ...holder];
    const then = text(this.#i18n.translate(OriginChainMessage.Then));
    const segments: Array<Segment> = [];

    for (const step of steps) {
      if (segments.length > 0) {
        segments.push(then);
      }

      segments.push(...step);
    }

    return segments;
  });

  #hop(hop: OriginHop): ReadonlyArray<Segment> {
    switch (hop.kind) {
      case OriginHopKind.Choice: {
        const slot = this.names().slots?.get(hop.slot) ?? hop.slot;

        return [text(this.#i18n.translate(OriginChainMessage.Choice, { slot }))];
      }

      case OriginHopKind.Grant: {
        return [text(this.#i18n.translate(OriginChainMessage.Grant, { name: this.#entry(hop.by) }))];
      }

      case OriginHopKind.Inventory: {
        const item = this.names().items?.get(hop.item) ?? this.#i18n.translate(OriginChainMessage.UnknownItem);

        return [text(this.#i18n.translate(OriginChainMessage.Inventory, { item, state: hop.state }))];
      }

      case OriginHopKind.Condition: {
        return [text(this.#condition(hop))];
      }

      case OriginHopKind.Effect: {
        return [text(this.#appliedBy(this.#entry(hop.effect), hop.appliedBy))];
      }

      case OriginHopKind.Override: {
        return this.#override(hop);
      }

      case OriginHopKind.Environment:
      case OriginHopKind.Variant:
      case OriginHopKind.Companion: {
        return [text(this.#holder(hop))];
      }

      default: {
        return hop satisfies never;
      }
    }
  }

  /** An environment, variant rule or companion ability in play: the entry that holds the rule element. */
  #holder(hop: HolderHop): string {
    if (hop.kind === OriginHopKind.Environment) {
      return this.#entry(hop.environment);
    }

    if (hop.kind === OriginHopKind.Variant) {
      return this.#entry(hop.rule);
    }

    const { companion, ability } = hop;

    return this.#i18n.translate(OriginChainMessage.CompanionAbility, { companion, name: this.#entry(ability) });
  }

  #condition(hop: ConditionHop): string {
    const condition = this.#i18n.translate(OriginChainMessage.Condition, {
      name: this.#entry(hop.condition),
      hasValue: hop.value === undefined ? 'no' : 'yes',
      value: hop.value === undefined ? '' : this.#format.number(hop.value),
    });

    return this.#appliedBy(condition, hop.appliedBy);
  }

  /** Who set it, then when, relative to now, then their note. */
  #override(hop: OverrideHop): ReadonlyArray<Segment> {
    const user = this.names().users?.get(hop.by) ?? this.#i18n.translate(OriginChainMessage.UnknownUser);

    const setBy: Array<Segment> = [
      text(this.#i18n.translate(OriginChainMessage.SetBy, { user })),
      { kind: SegmentKind.Date, at: hop.at },
    ];

    if (hop.note !== undefined) {
      setBy.push(text(this.#i18n.translate(OriginChainMessage.Note, { note: hop.note })));
    }

    return setBy;
  }

  /** A condition or effect, with the campaign event that applied it when the caller could name it. */
  #appliedBy(hop: string, appliedBy: EventRef | undefined): string {
    const event = appliedBy === undefined ? undefined : this.names().events?.get(appliedBy);

    return event === undefined ? hop : this.#i18n.translate(OriginChainMessage.AppliedBy, { hop, event });
  }

  #entry(entry: ContentId): string {
    return this.entryNames().get(entry) ?? this.#i18n.translate(OriginChainMessage.UnknownEntry);
  }
}
