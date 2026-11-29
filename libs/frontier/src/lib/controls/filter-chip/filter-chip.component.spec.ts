import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { FilterOperator } from '../filter-bar/filter-bar.types';
import { FilterChip, FilterChipSegment } from './filter-chip.component';

interface Inputs {
  readonly value?: string;
  readonly operator?: FilterOperator;
  readonly expanded?: boolean;
  readonly operators?: ReadonlyArray<FilterOperator>;
  readonly readonly?: boolean;
}

function render(inputs: Inputs = {}): ComponentFixture<FilterChip> {
  // A headless test window has no focus; the chip ignores a blur caused by leaving the window.
  vi.spyOn(document, 'hasFocus').mockReturnValue(true);
  TestBed.configureTestingModule({ providers: [...provideFrontierI18nTesting()] });
  const fixture = TestBed.createComponent(FilterChip);
  fixture.componentRef.setInput('property', 'Rarity');
  fixture.componentRef.setInput('value', inputs.value ?? 'Rare');
  fixture.componentRef.setInput('operator', inputs.operator ?? FilterOperator.Is);
  fixture.componentRef.setInput('expanded', inputs.expanded ?? false);
  fixture.componentRef.setInput('controls', 'rarity-editor');
  fixture.componentRef.setInput('operators', inputs.operators ?? []);
  fixture.componentRef.setInput('readonly', inputs.readonly ?? false);
  fixture.detectChanges();

  return fixture;
}

function host(fixture: ComponentFixture<FilterChip>): HTMLElement {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

function buttons(fixture: ComponentFixture<FilterChip>): Array<HTMLButtonElement> {
  return [...host(fixture).querySelectorAll('button')];
}

describe(FilterChip, () => {
  it('is a group named by one phrase per operator', () => {
    const phrases = [
      [FilterOperator.Is, 'Rarity is Rare'],
      [FilterOperator.IsNot, 'Rarity is not Rare'],
      [FilterOperator.IsAnyOf, 'Rarity is any of Rare'],
      [FilterOperator.Between, 'Rarity is between Rare'],
      [FilterOperator.IsEmpty, 'Rarity is empty'],
    ] as const;

    for (const [operator, phrase] of phrases) {
      TestBed.resetTestingModule();
      const group = host(render({ operator }));

      expect(group.getAttribute('role')).toBe('group');
      expect(group.getAttribute('aria-label')).toBe(phrase);
    }
  });

  it('shows is empty as a finished chip with no value segment', () => {
    const fixture = render({
      operator: FilterOperator.IsEmpty,
      value: '',
      operators: [FilterOperator.Is, FilterOperator.IsEmpty],
    });

    expect(buttons(fixture).map((button) => button.textContent.trim())).not.toContain('Choose a value');
    expect(host(fixture).textContent).toContain('is empty');
  });

  it('does not drop is empty when focus leaves it', () => {
    const fixture = render({ operator: FilterOperator.IsEmpty, value: '' });
    const dropped = vi.fn<() => void>();
    fixture.componentInstance.dropped.subscribe(() => {
      dropped();
    });
    host(fixture).dispatchEvent(new FocusEvent('focusout', { relatedTarget: document.body }));

    expect(dropped).not.toHaveBeenCalled();
  });

  it('is one control-size token tall', () => {
    expect(host(render()).classList).toContain('h-control-sm');
  });

  it('exposes aria-expanded and aria-controls on each editing segment', () => {
    const [property, operator, value] = buttons(render({ expanded: true }));

    for (const segment of [property, operator, value]) {
      expect(segment?.getAttribute('aria-expanded')).toBe('true');
      expect(segment?.getAttribute('aria-controls')).toBe('rarity-editor');
    }
  });

  it('opens the editor on the segment pressed', () => {
    const fixture = render();
    const pressed: Array<FilterChipSegment> = [];
    fixture.componentInstance.segmentPressed.subscribe((segment) => {
      pressed.push(segment);
    });

    for (const segment of buttons(fixture).slice(0, 3)) {
      segment.click();
    }

    expect(pressed).toStrictEqual([FilterChipSegment.Property, FilterChipSegment.Operator, FilterChipSegment.Value]);
  });

  it('removes from the cross and from Backspace', () => {
    const fixture = render();
    let removals = 0;
    fixture.componentInstance.removed.subscribe(() => {
      removals += 1;
    });

    buttons(fixture).at(-1)?.click();
    buttons(fixture)[0]?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));

    expect(removals).toBe(2);
  });

  it('drops a draft when focus leaves with no editor open', () => {
    const fixture = render({ value: '' });
    let drops = 0;
    fixture.componentInstance.dropped.subscribe(() => {
      drops += 1;
    });

    host(fixture).dispatchEvent(new FocusEvent('focusout', {}));

    expect(drops).toBe(1);
  });

  it('keeps a draft while its editor is open, and a chip with a value', () => {
    for (const inputs of [{ value: '', expanded: true }, { value: 'Rare' }]) {
      TestBed.resetTestingModule();
      const fixture = render(inputs);
      let drops = 0;
      fixture.componentInstance.dropped.subscribe(() => {
        drops += 1;
      });

      host(fixture).dispatchEvent(new FocusEvent('focusout', {}));

      expect(drops).toBe(0);
    }
  });

  it('keeps a draft while focus moves between its own segments', () => {
    const fixture = render({ value: '' });
    let drops = 0;
    fixture.componentInstance.dropped.subscribe(() => {
      drops += 1;
    });

    const operator = host(fixture).querySelectorAll('button').item(1);
    host(fixture).dispatchEvent(new FocusEvent('focusout', { relatedTarget: operator }));

    expect(drops).toBe(0);
  });

  it('drops a draft when focus moves to an element outside it', () => {
    const fixture = render({ value: '' });
    const outside = document.createElement('button');
    let drops = 0;
    fixture.componentInstance.dropped.subscribe(() => {
      drops += 1;
    });

    host(fixture).dispatchEvent(new FocusEvent('focusout', { relatedTarget: outside }));

    expect(drops).toBe(1);
  });

  it('names a draft by its property and operator and prompts for a value', () => {
    const fixture = render({ value: '' });
    const names = buttons(fixture);

    expect(host(fixture).getAttribute('aria-label')).toBe('Rarity is');
    expect(names[2]?.textContent.trim()).toBe('Choose a value');
    expect(names.at(-1)?.getAttribute('aria-label')).toBe('Remove filter: Rarity is');
  });

  it('names the remove button after the whole phrase', () => {
    expect(buttons(render()).at(-1)?.getAttribute('aria-label')).toBe('Remove filter: Rarity is Rare');
  });

  it('keeps a draft while a press is under way inside it', () => {
    const fixture = render({ value: '' });
    let drops = 0;
    fixture.componentInstance.dropped.subscribe(() => {
      drops += 1;
    });
    const segment = host(fixture).querySelectorAll('button').item(1);

    segment.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    host(fixture).dispatchEvent(new FocusEvent('focusout', {}));

    expect(drops).toBe(0);
  });

  it('ignores a held Backspace', () => {
    const fixture = render();
    let removals = 0;
    fixture.componentInstance.removed.subscribe(() => {
      removals += 1;
    });

    buttons(fixture)[0]?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', repeat: true, bubbles: true }));

    expect(removals).toBe(0);
  });

  it('keeps a draft while focus moves into an open menu', () => {
    const fixture = render({ value: '' });
    const menu = document.createElement('div');
    menu.className = 'cdk-overlay-container';
    const item = document.createElement('button');
    menu.append(item);
    document.body.append(menu);
    let drops = 0;
    fixture.componentInstance.dropped.subscribe(() => {
      drops += 1;
    });

    host(fixture).dispatchEvent(new FocusEvent('focusout', { relatedTarget: item }));
    menu.remove();

    expect(drops).toBe(0);
  });

  it('offers the operators in a menu on the operator segment', () => {
    const fixture = render({ operators: [FilterOperator.Is, FilterOperator.IsNot, FilterOperator.IsAnyOf] });
    const changes: Array<FilterOperator> = [];
    fixture.componentInstance.operatorChanged.subscribe((operator) => {
      changes.push(operator);
    });

    const trigger = [...host(fixture).querySelectorAll('button')].find((button) =>
      String(button.getAttribute('aria-label')).includes('Operator'),
    );

    trigger?.click();
    fixture.detectChanges();

    const choice = [...document.querySelectorAll<HTMLButtonElement>('.cdk-overlay-container button')].find(
      (button) => button.textContent.trim() === 'is not',
    );

    choice?.click();
    fixture.detectChanges();

    expect(trigger).toBeDefined();
    expect(changes).toStrictEqual([FilterOperator.IsNot]);
    expect(trigger?.getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps the operator a plain segment with one operator', () => {
    const fixture = render({ operators: [FilterOperator.Is] });

    expect(buttons(fixture)).toHaveLength(4);
  });

  it('shows only the cross when readonly', () => {
    const fixture = render({ readonly: true, operators: [FilterOperator.Is, FilterOperator.IsNot] });
    let removals = 0;
    fixture.componentInstance.removed.subscribe(() => {
      removals += 1;
    });

    buttons(fixture).at(-1)?.click();

    expect(buttons(fixture)).toHaveLength(1);
    expect(host(fixture).textContent).toContain('Rare');
    expect(removals).toBe(1);
  });
});
