import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DistanceUnit, Temporal } from '@pioneer/shared/kernel';
import { assert, integer, property } from 'fast-check';
import { describe, expect, it } from 'vitest';

import { DateDisplay } from '../date/date.component';
import { DISTANCE_UNIT, LocaleFormat } from './locale-format';

/** Tags with no catalog, so only the `Intl` formats are under test. */
const TAGS = ['de', 'ar', 'ja'] as const;

/** The part of a signed number that carries its sign, by `Math.sign` (zero shows a plus). */
const SIGN_PART = new Map([
  [-1, 'minusSign'],
  [0, 'plusSign'],
  [1, 'plusSign'],
]);

const DIGIT_PARTS: ReadonlySet<string> = new Set(['integer', 'group']);

const LORE = ['Elf', 'Human', 'Orc'] as const;

function setup(tag: string, unit: DistanceUnit = DistanceUnit.Feet): LocaleFormat {
  TestBed.configureTestingModule({
    imports: [
      TranslocoTestingModule.forRoot({
        langs: { en: {}, [tag]: {} },
        translocoConfig: { availableLangs: ['en', tag], defaultLang: tag },
      }),
    ],
    providers: [{ provide: DISTANCE_UNIT, useValue: signal(unit).asReadonly() }],
  });

  const format = TestBed.inject(LocaleFormat);
  TestBed.inject(TranslocoService).setActiveLang(tag);

  return format;
}

describe.each(TAGS)('LocaleFormat under %s', (tag) => {
  it('formats numbers with the locale digits and separators', () => {
    expect(setup(tag).number(1_234_567.5)).toBe(new Intl.NumberFormat(tag).format(1_234_567.5));
  });

  it('shows a modifier with the locale sign', () => {
    const format = setup(tag);
    const signed = new Intl.NumberFormat(tag, { signDisplay: 'always' });

    expect(format.number(7, { signDisplay: 'always' })).toBe(signed.format(7));
    expect(format.number(-7, { signDisplay: 'always' })).toBe(signed.format(-7));
    expect(format.number(0, { signDisplay: 'always' })).toBe(signed.format(0));
  });

  it('keeps the sign and the value of a number it shows', () => {
    const format = setup(tag);
    const plain = new Intl.NumberFormat(tag);

    assert(
      property(integer({ min: -200, max: 200 }), (value) => {
        const parts = new Intl.NumberFormat(tag, { signDisplay: 'always' }).formatToParts(value);
        const shown = format.number(value, { signDisplay: 'always' });

        expect(shown).toBe(parts.map((part) => part.value).join(''));
        expect(parts.map((part) => part.type)).toContain(SIGN_PART.get(Math.sign(value)));
        expect(
          parts
            .filter((part) => DIGIT_PARTS.has(part.type))
            .map((part) => part.value)
            .join(''),
        ).toBe(plain.format(Math.abs(value)));
      }),
    );
  });

  it('joins lists the locale way', () => {
    expect(setup(tag).list(LORE)).toBe(new Intl.ListFormat(tag, { type: 'conjunction', style: 'long' }).format(LORE));
  });

  it('keeps every item and the locale separators when a list is split', () => {
    const format = setup(tag);
    const parts = format.listParts(LORE);

    expect(parts.filter((part) => part.type === 'element').map((part) => part.value)).toStrictEqual([...LORE]);
    expect(parts.map((part) => part.value).join('')).toBe(format.list(LORE));
  });

  it('shows distances in feet in the locale unit', () => {
    expect(setup(tag).distance(30)).toBe(new Intl.NumberFormat(tag, { style: 'unit', unit: 'foot' }).format(30));
  });

  it('shows metres at 1.5 m per square', () => {
    expect(setup(tag, DistanceUnit.Metres).distance(25)).toBe(
      new Intl.NumberFormat(tag, { style: 'unit', unit: 'meter', maximumFractionDigits: 1 }).format(7.5),
    );
  });

  it('sorts names with the locale collation', () => {
    const format = setup(tag);
    const names = ['Zwerg', 'Ärger', 'Elf', 'Orc'];
    const collator = new Intl.Collator(tag);

    expect(names.toSorted((left, right) => format.compare(left, right))).toStrictEqual(
      names.toSorted(collator.compare),
    );
    expect(names.toSorted((left, right) => format.compareNames(left, right))).toStrictEqual(
      names.toSorted(new Intl.Collator(tag, { sensitivity: 'base' }).compare),
    );
  });
});

describe('LocaleFormat tags differ from English', () => {
  it('groups and separates German numbers and lists the German way', () => {
    const format = setup('de');

    expect(format.number(1_234_567.5)).toBe('1.234.567,5');
    expect(format.list(LORE)).toBe('Elf, Human und Orc');
  });

  it('lists Japanese items with the ideographic comma and no English "and"', () => {
    expect(setup('ja').list(LORE)).toBe('Elf、Human、Orc');
  });
});

describe.each(TAGS)('DateDisplay under %s', (tag) => {
  it('renders a date in the locale', async () => {
    setup(tag);
    const fixture = TestBed.createComponent(DateDisplay);
    fixture.componentRef.setInput('value', Temporal.PlainDate.from('2026-10-07'));
    await fixture.whenStable();

    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    expect((fixture.nativeElement as HTMLElement).textContent.trim()).toBe(
      Temporal.PlainDate.from('2026-10-07').toLocaleString(tag, { dateStyle: 'medium' }),
    );
  });
});
