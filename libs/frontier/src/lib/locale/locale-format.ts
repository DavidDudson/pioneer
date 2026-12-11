import { computed, inject, Injectable, InjectionToken, signal } from '@angular/core';
import type { Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { DistanceUnit, feetToMetres } from '@pioneer/shared/kernel';

/** The viewer's distance unit. The app provides it from its preferences; frontier defaults to feet. */
export const DISTANCE_UNIT = new InjectionToken<Signal<DistanceUnit>>('DISTANCE_UNIT', {
  providedIn: 'root',
  factory: (): Signal<DistanceUnit> => signal(DistanceUnit.Feet).asReadonly(),
});

/** At most one decimal for metres (1.5 m squares); feet are always whole. */
const METRES_FRACTION_DIGITS = 1;

/** One part of a formatted list: an item, or the words and punctuation between items. */
export interface ListPart {
  readonly type: 'element' | 'literal';
  readonly value: string;
}

/**
 * `Intl` formatting in the active UI locale (ADR-0009): numbers, lists,
 * distances and sorting. Every call reads the locale signal, so format inside
 * a `computed` and it re-renders on a locale switch (see `fr-distance`).
 */
@Injectable({ providedIn: 'root' })
export class LocaleFormat {
  readonly #i18n = inject(TranslocoService);
  readonly #distanceUnit = inject(DISTANCE_UNIT);

  /** The active UI locale (BCP 47). */
  public readonly locale: Signal<string> = toSignal(this.#i18n.langChanges$, {
    initialValue: this.#i18n.getActiveLang(),
  });

  /**
   * Building an `Intl` formatter costs far more than using one, and a sheet formats hundreds of values per render, so
   * each is built once per locale and options.
   */
  readonly #numberFormats = new Map<string, Intl.NumberFormat>();
  readonly #listFormats = new Map<string, Intl.ListFormat>();
  readonly #segmenters = new Map<string, Intl.Segmenter>();

  public number(value: number, options?: Intl.NumberFormatOptions): string {
    const locale = this.locale();
    const key = `${locale}|${JSON.stringify(options ?? {})}`;
    let format = this.#numberFormats.get(key);

    if (format === undefined) {
      format = new Intl.NumberFormat(locale, options);
      this.#numberFormats.set(key, format);
    }

    return format.format(value);
  }

  #listFormat(type: Intl.ListFormatType): Intl.ListFormat {
    const locale = this.locale();
    const key = `${locale}|${type}`;
    let format = this.#listFormats.get(key);

    if (format === undefined) {
      format = new Intl.ListFormat(locale, { type, style: 'long' });
      this.#listFormats.set(key, format);
    }

    return format;
  }

  #segmenter(granularity: 'word' | 'grapheme'): Intl.Segmenter {
    const locale = this.locale();
    const key = `${locale}|${granularity}`;
    let segmenter = this.#segmenters.get(key);

    if (segmenter === undefined) {
      segmenter = new Intl.Segmenter(locale, { granularity });
      this.#segmenters.set(key, segmenter);
    }

    return segmenter;
  }

  /** "Elf, Human and Orc", joined the locale's way. */
  public list(items: ReadonlyArray<string>, type: Intl.ListFormatType = 'conjunction'): string {
    return this.#listFormat(type).format(items);
  }

  /**
   * The parts of `list`, in order: each item as `element` and the words and punctuation between them as `literal`, so
   * a caller that renders the items itself (as chips) keeps the locale's separators.
   */
  public listParts(items: ReadonlyArray<string>, type: Intl.ListFormatType = 'conjunction'): ReadonlyArray<ListPart> {
    return this.#listFormat(type).formatToParts(items);
  }

  /** A distance given in feet (as the rules write it), shown in the viewer's unit: "30 ft" or "9 m". */
  public distance(feet: number): string {
    if (this.#distanceUnit() === DistanceUnit.Metres) {
      return this.number(feetToMetres(feet), {
        style: 'unit',
        unit: 'meter',
        maximumFractionDigits: METRES_FRACTION_DIGITS,
      });
    }

    return this.number(feet, { style: 'unit', unit: 'foot' });
  }

  /**
   * Up to two initials for a name: the first character of its first and last words, upper-cased the locale's
   * way. Words and characters are segmented in the locale, so a combining accent or an emoji stays whole and
   * punctuation is skipped. Empty when the name has no words.
   */
  public initials(name: string): string {
    const locale = this.locale();

    const words = [...this.#segmenter('word').segment(name)]
      .values()
      .filter((segment) => segment.isWordLike === true)
      .map((segment) => segment.segment)
      .toArray();

    const graphemes = this.#segmenter('grapheme');
    const first = (word: string | undefined): string => [...graphemes.segment(word ?? '')][0]?.segment ?? '';
    const last = words.length > 1 ? first(words.at(-1)) : '';

    return `${first(words[0])}${last}`.toLocaleUpperCase(locale);
  }

  /** Built once per locale: a sort compares thousands of pairs (a shop's items). */
  readonly #collator = computed(() => new Intl.Collator(this.locale()));

  /** Built once per locale; base sensitivity makes case and accents no difference to the order. */
  readonly #nameCollator = computed(() => new Intl.Collator(this.locale(), { sensitivity: 'base' }));

  /** Locale-aware ordering for sorting names, ignoring case and accents ("Éclair" sorts with "Eclair" and "eclair"). */
  public compareNames(left: string, right: string): number {
    return this.#nameCollator().compare(left, right);
  }

  /** Locale-aware ordering for sorting labels. */
  public compare(left: string, right: string): number {
    return this.#collator().compare(left, right);
  }
}
