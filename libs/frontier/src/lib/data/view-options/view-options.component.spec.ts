import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';

import type { ComponentInputs } from '../../testing/component-inputs';
import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import type { TableColumn } from '../table/table-features';
import { tableSchema } from '../table/table-schema';
import { ViewOptions } from './view-options.component';

interface Row {
  readonly name: string;
}

/** `Name`, which cannot be hidden, then `Column 1` up to `count - 1`, alternately in the groups *Core* and *Extra*. */
function columnsOf(count: number): ReadonlyArray<TableColumn<Row>> {
  const schema = tableSchema<Row>().addText({ id: 'name', header: 'Name', value: (row) => row.name, group: 'Core' });

  for (let index = 1; index < count; index += 1) {
    schema.addText({
      id: `c${index}`,
      header: `Column ${index}`,
      value: (row) => row.name,
      hideable: true,
      group: index % 2 === 0 ? 'Core' : 'Extra',
    });
  }

  return schema.build();
}

interface Rendered {
  readonly fixture: ComponentFixture<ViewOptions<Row>>;
  readonly host: HTMLElement;
  readonly shown: () => ReadonlyArray<string> | undefined;
}

async function render(inputs: ComponentInputs<ViewOptions<Row>> = {}, count = 4): Promise<Rendered> {
  TestBed.configureTestingModule({ providers: [...provideFrontierI18nTesting(), provideRouter([])] });
  const fixture = TestBed.createComponent(ViewOptions<Row>);
  fixture.componentRef.setInput('columns', columnsOf(count));

  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }

  await fixture.whenStable();

  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return { fixture, host: fixture.nativeElement as HTMLElement, shown: () => fixture.componentInstance.visible() };
}

/** Opens the dropdown. Its panel is in the overlay container, not in the component. */
async function openPanel({ fixture, host }: Rendered): Promise<HTMLElement> {
  host.querySelector<HTMLButtonElement>('fr-dropdown button')?.click();
  await fixture.whenStable();
  const panel = document.querySelector<HTMLElement>('[role="group"]');

  if (panel === null) {
    throw new Error('Expected the panel');
  }

  return panel;
}

function button(panel: HTMLElement, label: string): HTMLButtonElement {
  const found = [...panel.querySelectorAll<HTMLButtonElement>('button')].find(
    (candidate) => candidate.textContent.trim() === label || candidate.getAttribute('aria-label') === label,
  );

  if (found === undefined) {
    throw new Error(`Expected a ${label} button`);
  }

  return found;
}

function searchInput(panel: HTMLElement): HTMLInputElement {
  const input = panel.querySelector<HTMLInputElement>('fr-search-input input');

  if (input === null) {
    throw new Error('Expected the search input');
  }

  return input;
}

function nameInput(panel: HTMLElement): HTMLInputElement {
  const input = panel.querySelector<HTMLInputElement>('fr-text-input input');

  if (input === null) {
    throw new Error('Expected the preset name input');
  }

  return input;
}

async function typeName({ fixture }: Rendered, panel: HTMLElement, name: string): Promise<void> {
  const input = nameInput(panel);
  input.value = name;
  input.dispatchEvent(new Event('input'));
  await fixture.whenStable();
}

function toggles(panel: HTMLElement): Array<HTMLButtonElement> {
  return [...panel.querySelectorAll<HTMLButtonElement>('fr-toggle-button button')];
}

describe(ViewOptions, () => {
  it('offers a dropdown from lg up and a drawer below it', async () => {
    const { host } = await render();
    expect(host.querySelector('fr-box[shownfrom] fr-dropdown, fr-box fr-dropdown')).not.toBeNull();
    expect(host.querySelector('fr-box fr-drawer')).not.toBeNull();
  });

  it('lists every column as a toggle, pressed when shown', async () => {
    const panel = await openPanel(await render({ visible: ['name', 'c1'] }));

    expect(
      toggles(panel).map((toggle) => [toggle.textContent.trim(), toggle.getAttribute('aria-pressed')]),
    ).toStrictEqual([
      ['Name', 'true'],
      ['Column 2', 'false'],
      ['Column 1', 'true'],
      ['Column 3', 'false'],
    ]);
  });

  it('locks a column that cannot be hidden', async () => {
    const panel = await openPanel(await render());
    expect(button(panel, 'Name').disabled).toBe(true);
    expect(button(panel, 'Column 1').disabled).toBe(false);
  });

  it('heads the toggles by group when columns name more than one', async () => {
    const panel = await openPanel(await render());

    expect([...panel.querySelectorAll('h3')].map((heading) => heading.textContent.trim())).toStrictEqual([
      'Core',
      'Extra',
      'Order',
    ]);
  });

  it('hides a column, keeping the order of the rest', async () => {
    const rendered = await render({ visible: ['c2', 'name', 'c1'] });
    const panel = await openPanel(rendered);
    button(panel, 'Column 1').click();
    await rendered.fixture.whenStable();
    expect(rendered.shown()).toStrictEqual(['c2', 'name']);
  });

  it('moves a column up and down in the order list', async () => {
    const rendered = await render({ visible: ['name', 'c1', 'c2'] });
    const panel = await openPanel(rendered);
    button(panel, 'Move Column 2 up').click();
    await rendered.fixture.whenStable();
    expect(rendered.shown()).toStrictEqual(['name', 'c2', 'c1']);
    button(panel, 'Move Name down').click();
    await rendered.fixture.whenStable();
    expect(rendered.shown()).toStrictEqual(['c2', 'name', 'c1']);
  });

  it('disables Move up on the first column and Move down on the last', async () => {
    const panel = await openPanel(await render({ visible: ['name', 'c1'] }));
    expect(button(panel, 'Move Name up').disabled).toBe(true);
    expect(button(panel, 'Move Column 1 down').disabled).toBe(true);
  });

  it('shows every column with Show all, then returns to the default with Reset', async () => {
    const rendered = await render({ visible: ['c1', 'name'] });
    const panel = await openPanel(rendered);
    expect(button(panel, 'Reset').disabled).toBe(false);
    button(panel, 'Show all').click();
    await rendered.fixture.whenStable();
    expect(rendered.shown()).toStrictEqual(['c1', 'name', 'c2', 'c3']);
    expect(button(panel, 'Show all').disabled).toBe(true);
    button(panel, 'Reset').click();
    await rendered.fixture.whenStable();
    expect(rendered.shown()).toBeUndefined();
  });

  it('enables Reset when the default columns only change order', async () => {
    const panel = await openPanel(await render({ visible: ['c1', 'name', 'c2', 'c3'] }));
    expect(button(panel, 'Reset').disabled).toBe(false);
  });

  it('has Reset and Show all off when every column shows by default', async () => {
    const panel = await openPanel(await render());
    expect(button(panel, 'Reset').disabled).toBe(true);
    expect(button(panel, 'Show all').disabled).toBe(true);
  });

  it('shows no density switch or presets unless asked', async () => {
    const panel = await openPanel(await render());
    expect(panel.querySelector('fr-table-density')).toBeNull();
    expect(panel.textContent).not.toContain('Presets');
  });

  it('sets the density from the switch', async () => {
    const rendered = await render({ showDensity: true });
    const panel = await openPanel(rendered);
    button(panel, 'Compact').click();
    await rendered.fixture.whenStable();
    expect(rendered.fixture.componentInstance.density()).toBe('compact');
  });

  it('applies a preset in one press', async () => {
    const rendered = await render({ presets: [{ name: 'Brief', columns: ['c2', 'name'] }] });
    const panel = await openPanel(rendered);
    button(panel, 'Brief').click();
    await rendered.fixture.whenStable();
    expect(rendered.shown()).toStrictEqual(['c2', 'name']);
    expect(button(panel, 'Brief').getAttribute('aria-pressed')).toBe('true');
  });

  it('saves the shown columns under a name and removes a preset', async () => {
    const rendered = await render({
      presetsEditable: true,
      visible: ['name', 'c1'],
      presets: [{ name: 'Brief', columns: ['name'] }],
    });

    const saved: Array<unknown> = [];
    const removed: Array<string> = [];
    rendered.fixture.componentInstance.presetSaved.subscribe((preset) => {
      saved.push(preset);
    });
    rendered.fixture.componentInstance.presetRemoved.subscribe((name) => {
      removed.push(name);
    });
    const panel = await openPanel(rendered);
    expect(button(panel, 'Save columns as preset').disabled).toBe(true);

    const input = nameInput(panel);
    input.value = 'Mine';
    input.dispatchEvent(new Event('input'));
    await rendered.fixture.whenStable();

    button(panel, 'Save columns as preset').click();
    button(panel, 'Remove preset Brief').click();
    expect(saved).toStrictEqual([{ name: 'Mine', columns: ['name', 'c1'] }]);
    expect(removed).toStrictEqual(['Brief']);
  });

  it('keeps Save off for an empty name, a name over the limit and a full list', async () => {
    const rendered = await render({ presetsEditable: true, maxPresetNameLength: 5, maxPresets: 1 });
    const panel = await openPanel(rendered);
    const save = (): HTMLButtonElement => button(panel, 'Save columns as preset');

    await typeName(rendered, panel, '');
    expect(save().disabled).toBe(true);

    await typeName(rendered, panel, 'Mine');
    expect(save().disabled).toBe(false);

    await typeName(rendered, panel, 'Too long');
    expect(save().disabled).toBe(true);

    rendered.fixture.componentRef.setInput('presets', [{ name: 'Brief', columns: ['name'] }]);
    await typeName(rendered, panel, 'Mine');
    expect(save().disabled).toBe(true);

    await typeName(rendered, panel, 'Brief');
    expect(save().disabled).toBe(false);
  });

  it('counts the saved views toward the limit through savedNames, and still allows replacing one', async () => {
    const rendered = await render({ presetsEditable: true, maxPresets: 2, savedNames: ['Casters', 'Newest'] });
    const panel = await openPanel(rendered);

    await typeName(rendered, panel, 'Mine');
    expect(button(panel, 'Save columns as preset').disabled).toBe(true);

    await typeName(rendered, panel, 'Newest');
    expect(button(panel, 'Save columns as preset').disabled).toBe(false);
  });

  it('has a search from eleven columns, and none at ten', async () => {
    const ten = await openPanel(await render({}, 10));
    expect(ten.querySelector('fr-search-input')).toBeNull();
    TestBed.resetTestingModule();
    const eleven = await openPanel(await render({}, 11));
    expect(eleven.querySelector('fr-search-input')).not.toBeNull();
  });

  it('narrows the toggles to the columns the search matches', async () => {
    const rendered = await render({}, 11);
    const panel = await openPanel(rendered);
    const input = searchInput(panel);
    input.value = 'Column 10';
    input.dispatchEvent(new Event('input'));
    await rendered.fixture.whenStable();
    expect(toggles(panel).map((toggle) => toggle.textContent.trim())).toStrictEqual(['Column 10']);
  });
});
