import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { injectTranslate, LocaleFormat, Stack, Text } from '@pioneer/frontier';
import { BaseTermKind, LineStatusKind, OverrideStatusKind, SuppressionReason, TermSign } from '@pioneer/rules/engine';
import type {
  BaseTerm,
  BreakdownLine,
  LineStatus,
  OverrideLine,
  OverrideStatus,
  RuleId,
  StatisticValue,
} from '@pioneer/rules/engine';
import { formatSummary } from '@pioneer/rules/predicate';
import type { PredicateSummary } from '@pioneer/rules/predicate';
import { ContentId, OriginHopKind } from '@pioneer/rules/sdk';
import type { StatisticKind } from '@pioneer/rules/sdk';
import type { MessageDescriptor } from '@pioneer/shared/kernel';

import { NO_ORIGIN_NAMES } from '../origin-chain/origin-names';
import type { OriginNames } from '../origin-chain/origin-names';
import { BaseTerms } from './base-terms/base-terms.component';
import { BreakdownLines } from './breakdown-lines/breakdown-lines.component';
import { BreakdownMessage, LINE_STATUS_ORDER } from './breakdown-messages';
import { labelName, lineValue, summaryFormat } from './line-words';
import type { LabelNames } from './line-words';
import { movementCostRule, movementCostWords } from './movement-cost-words';
import type { RuleLabel } from './movement-cost-words';
import { numberStyle } from './number-style';
import { OverrideLines } from './override-lines/override-lines.component';
import { STATISTIC_NAMES } from './reference-names';
import { formulaWords } from './reference-words';
import type { ShownBreakdown, ShownLine, ShownOverride, ShownTerm } from './shown-breakdown';

/** A line and where it was in the engine's list, so lines of one status keep the engine's order. */
interface Placed {
  readonly line: BreakdownLine;
  readonly index: number;
}

function rank(status: LineStatus): number {
  return LINE_STATUS_ORDER.indexOf(status.kind);
}

/**
 * A statistic's breakdown (rules-engine.md, "Modifiers and stacking" and "Overrides"): its base and the terms of the
 * base formula that give it, then every modifier that reaches it, then its `Change`s and set overrides. Lines are
 * listed applied first, then conditional, suppressed, inactive and failed; each reads as its name, signed value and
 * type ("+1 status"), and one that does not simply apply is marked in text with what explains it: the line that beat
 * or removed it, when it would hold, or why it failed. Override lines keep the order they ran in and read as what
 * they did ("override 18 → 20"). When a set override pinned the total, a note above the base names it and keeps the
 * computed value in view.
 *
 * Read-only and presentational (ADR-0028): the caller passes the engine's `StatisticValue` and the display names of
 * the entries its lines and terms come from. A line is called by its `display.label`, else by the name the caller
 * gives its rule in `ruleNames`, else by its entry's name, else by the engine's message; a missing entry name shows
 * the id.
 *
 * ```html
 * <pio-breakdown [statistic]="ac" kind="dc" [entryNames]="names()" />
 * ```
 */
@Component({
  selector: 'pio-breakdown',
  imports: [BaseTerms, BreakdownLines, OverrideLines, Stack, Text, TranslocoPipe],
  templateUrl: './breakdown.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreakdownView {
  public readonly statistic = input.required<StatisticValue>();
  /** What the statistic is: a check's base, totals and override values carry a sign, a DC's or value's do not. */
  public readonly kind = input.required<StatisticKind>();
  /** Display names of the entries the lines come from, and of the variant rules that set a term. */
  public readonly entryNames = input<ReadonlyMap<ContentId, string>>(new Map());
  /** Names for rules that have no label of their own, before their entry's name (the playground's "Rule element 2"). */
  public readonly ruleNames = input<ReadonlyMap<RuleId, MessageDescriptor>>(new Map());
  /** Names for what the lines' origin chains refer to beyond entries: users, slots, items, events and packs. */
  public readonly originNames = input<OriginNames>(NO_ORIGIN_NAMES);

  protected readonly Message = BreakdownMessage;

  readonly #i18n = inject(TranslocoService);
  readonly #format = inject(LocaleFormat);
  readonly #statisticName = inject(STATISTIC_NAMES);
  /** Ticks when the locale changes or a message scope (`rules`, `predicate`, `engine`) finishes loading. */
  readonly #messages = injectTranslate();

  protected readonly shown = computed((): ShownBreakdown => {
    this.#messages();
    this.#format.locale();
    const statistic = this.statistic();
    const style = numberStyle(this.kind());

    const rules: ReadonlyArray<RuleLabel> = [
      ...statistic.lines.map(({ modifier }): RuleLabel => modifier),
      ...statistic.overrides,
      ...(statistic.form === undefined ? [] : [{ id: statistic.form.rule, label: statistic.form.label }]),
      ...movementCostRule(statistic),
    ];

    const placed = statistic.lines.map((line, index): Placed => ({ line, index }));

    const ordered = placed.toSorted(
      (left, right) => rank(left.line.status) - rank(right.line.status) || left.index - right.index,
    );

    return {
      pinned: this.#pinned(statistic, rules, style),
      form: this.#form(statistic),
      movementCost: movementCostWords(
        statistic,
        (rule) => this.#ruleName(rule, rules),
        (descriptor) => this.#translate(descriptor),
      ),
      base: this.#i18n.translate(BreakdownMessage.Base, { value: this.#format.number(statistic.baseValue, style) }),
      terms: statistic.base.map((term, index) => this.#term(term, index)),
      lines: ordered.map(({ line }) => this.#line(line, rules)),
      overrides: statistic.overrides.map((line) => this.#override(line, rules, style)),
    };
  });

  #pinned(
    statistic: StatisticValue,
    rules: ReadonlyArray<RuleLabel>,
    style: Intl.NumberFormatOptions,
  ): string | undefined {
    if (statistic.pinnedBy === undefined) {
      return undefined;
    }

    return this.#i18n.translate(BreakdownMessage.Pinned, {
      name: this.#ruleName(statistic.pinnedBy, rules),
      total: this.#format.number(statistic.total, style),
      computed: this.#format.number(statistic.computed, style),
    });
  }

  /** "22 from Plant Form (arboreal); yours 19", or that the character's own is higher; undefined outside a form. */
  #form({ form }: StatisticValue): string | undefined {
    if (form === undefined) {
      return undefined;
    }

    return labelName(form.summary, this.#labelNames(), (descriptor) => this.#translate(descriptor));
  }

  #term(term: BaseTerm, index: number): ShownTerm {
    const value = this.#i18n.translate(BreakdownMessage.TermValue, { value: this.#format.number(term.value) });

    if (term.kind === BaseTermKind.Rounding) {
      return { name: undefined, value, variant: undefined };
    }

    const leading = index === 0 && term.sign === TermSign.Plus;

    const variant =
      term.origin === undefined
        ? undefined
        : this.#i18n.translate(BreakdownMessage.TermVariant, { name: this.#entryName(term.origin.entry) });

    const words = formulaWords(term.formula, {
      translate: (descriptor) => this.#translate(descriptor),
      statisticName: this.#statisticName,
    });

    return { name: leading ? words : `${term.sign} ${words}`, value, variant };
  }

  #line(line: BreakdownLine, rules: ReadonlyArray<RuleLabel>): ShownLine {
    const { modifier, status } = line;

    const shown = {
      name: this.#name(modifier),
      origin: modifier.origin,
      value: lineValue(line, this.#i18n, this.#format),
      adjustedByText: this.#adjustedByText(line),
    };

    if (status.kind === LineStatusKind.Applied) {
      return { ...shown, status: undefined, detail: undefined };
    }

    return { ...shown, status: status.kind, detail: this.#detail(status, rules) };
  }

  /**
   * The entries whose adjustments changed a line that counts or might, each named once; undefined when none did. A
   * suppressed, inactive or failed line's value counts for nothing, and its remover is already named by its detail.
   */
  #adjustedByText({ adjustedBy, status }: BreakdownLine): string | undefined {
    if (status.kind !== LineStatusKind.Applied && status.kind !== LineStatusKind.Conditional) {
      return undefined;
    }

    const names = [...new Set(adjustedBy.map((id) => this.#adjusterName(id)))];

    return names.length === 0
      ? undefined
      : this.#i18n.translate(BreakdownMessage.AdjustedBy, { names: this.#format.list(names, 'conjunction') });
  }

  /** An adjusting rule by the name the caller gives it, else its entry's name, else its id (`<entry>#<rule>`). */
  #adjusterName(id: RuleId): string {
    const named = this.ruleNames().get(id);

    if (named !== undefined) {
      return this.#translate(named);
    }

    const [entry = id] = id.split('#');
    const parsed = ContentId.safeParse(entry);

    return parsed.success ? this.#entryName(parsed.data) : id;
  }

  #detail(
    status: Exclude<LineStatus, { readonly kind: typeof LineStatusKind.Applied }>,
    rules: ReadonlyArray<RuleLabel>,
  ): string | undefined {
    switch (status.kind) {
      case LineStatusKind.Suppressed: {
        const key =
          status.reason === SuppressionReason.Stacking ? BreakdownMessage.SuppressedBy : BreakdownMessage.RemovedBy;

        return this.#i18n.translate(key, {
          name: this.#ruleName(status.by, rules),
        });
      }

      case LineStatusKind.Conditional: {
        return status.beatenBy === undefined
          ? this.#appliesWhen(status.summary)
          : this.#beaten(status.summary, this.#ruleName(status.beatenBy, rules));
      }

      case LineStatusKind.Inactive: {
        return this.#i18n.translate(BreakdownMessage.Inactive);
      }

      case LineStatusKind.Failed: {
        return this.#translate(status.error);
      }

      default: {
        return status satisfies never;
      }
    }
  }

  /** "Applies when you Climb, but Steady Grip already counts for as much.": a conditional line an applied one already beats. */
  #beaten(summary: PredicateSummary | undefined, name: string): string {
    return this.#i18n.translate(BreakdownMessage.ConditionalBeatenBy, {
      hasSummary: summary === undefined ? 'no' : 'yes',
      summary: summary === undefined ? '' : formatSummary(summary, summaryFormat(this.#i18n, this.#format)),
      name,
    });
  }

  #override(line: OverrideLine, rules: ReadonlyArray<RuleLabel>, style: Intl.NumberFormatOptions): ShownOverride {
    const { status } = line;

    const shown = {
      name: this.#name(line),
      origin: line.origin,
      effect: this.#i18n.translate(BreakdownMessage.OverrideEffect, {
        mode: line.mode,
        replaced: this.#format.number(line.replaced, style),
        result: this.#format.number(line.result, style),
      }),
      byHand: line.origin.hops.some(({ kind }) => kind === OriginHopKind.Override),
    };

    if (status.kind === OverrideStatusKind.Applied) {
      return { ...shown, status: undefined, detail: undefined };
    }

    return {
      ...shown,
      status: status.kind,
      detail: this.#overrideDetail(status, rules),
    };
  }

  #overrideDetail(
    status: Exclude<OverrideStatus, { readonly kind: typeof OverrideStatusKind.Applied }>,
    rules: ReadonlyArray<RuleLabel>,
  ): string | undefined {
    switch (status.kind) {
      case OverrideStatusKind.Replaced: {
        return this.#i18n.translate(BreakdownMessage.ReplacedBy, {
          name: this.#ruleName(status.by, rules),
        });
      }

      case OverrideStatusKind.Conditional: {
        return this.#appliesWhen(status.summary);
      }

      case OverrideStatusKind.Inactive: {
        return this.#i18n.translate(BreakdownMessage.Inactive);
      }

      case OverrideStatusKind.Failed: {
        return this.#translate(status.error);
      }

      default: {
        return status satisfies never;
      }
    }
  }

  #appliesWhen(summary: PredicateSummary | undefined): string | undefined {
    if (summary === undefined) {
      return undefined;
    }

    return this.#i18n.translate(BreakdownMessage.AppliesWhen, {
      summary: formatSummary(summary, summaryFormat(this.#i18n, this.#format)),
    });
  }

  /** A rule a line names (the one that beat, removed, replaced or pinned it): by its name; else the caller's; else its id. */
  #ruleName(id: RuleId, rules: ReadonlyArray<RuleLabel>): string {
    const rule = rules.find((candidate) => candidate.id === id);

    if (rule !== undefined) {
      return this.#name(rule);
    }

    const named = this.ruleNames().get(id);

    return named === undefined ? id : this.#translate(named);
  }

  #name({ id, label }: RuleLabel): string {
    if ('text' in label) {
      return label.text;
    }

    const named = this.ruleNames().get(id);

    if (named !== undefined) {
      return this.#translate(named);
    }

    return labelName(label, this.#labelNames(), (descriptor) => this.#translate(descriptor));
  }

  #labelNames(): LabelNames {
    return { entries: this.entryNames(), items: this.originNames().items };
  }

  #entryName(entry: ContentId): string {
    return this.entryNames().get(entry) ?? entry;
  }

  #translate(descriptor: MessageDescriptor): string {
    return this.#i18n.translate(descriptor.key, descriptor.params);
  }
}
