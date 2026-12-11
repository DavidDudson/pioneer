import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import type { LinkTarget } from '@pioneer/frontier';
import { ConditionValue, ContentId, contentId, EntrySlug, PackId, RichText } from '@pioneer/rules/sdk';
import { describe, expect, it, vi } from 'vitest';

import { RichTextView } from '../rich-text/rich-text.component';
import { provideRichTextTesting } from '../testing/provide-rich-text-testing';
import { ContentPreview } from './content-preview.component';
import { provideEntryPreviews } from './entry-preview';
import type { EntryPreview } from './entry-preview';
import { CLUMSY_NOT_HELD_PREVIEW, CLUMSY_PREVIEW, FIREBALL, FIREBALL_PREVIEW } from './entry-preview.fixtures';

const OTHER = ContentId.parse(contentId(PackId.parse('player-core'), EntrySlug.parse('condition:clumsy')));

// A host is the only way to change the entry of a card that is already open.
@Component({
  selector: 'pio-content-preview-host',
  imports: [ContentPreview],
  // oxlint-disable-next-line @angular-eslint/component-max-inline-declarations
  template: `<pio-content-preview [entry]="entry()"><span id="trigger" tabindex="0">Name</span></pio-content-preview>`,
})
class Host {
  public readonly entry = signal(ContentId.parse(FIREBALL));
}

const REFERENCE = RichText.parse([{ type: 'paragraph', content: [{ type: 'ref', id: FIREBALL, label: 'Fireball' }] }]);

function render(known: boolean): ComponentFixture<RichTextView> {
  TestBed.configureTestingModule({
    providers: [
      provideRichTextTesting(),
      provideEntryPreviews({
        preview: (id: ContentId): EntryPreview | undefined => (known && id === FIREBALL ? FIREBALL_PREVIEW : undefined),
      }),
    ],
  });
  const fixture = TestBed.createComponent(RichTextView);
  fixture.componentRef.setInput('text', REFERENCE);
  fixture.detectChanges();

  return fixture;
}

/** Lets pending promises and the hover card's timers run. */
async function settled(): Promise<void> {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 50);
  });
}

function card(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[role="tooltip"]');
}

function tabStop(fixture: ComponentFixture<RichTextView>): Element | null {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return (fixture.nativeElement as HTMLElement).querySelector('[tabindex="0"]');
}

/** The card's code loads on first open, which a cold CI worker can take longer over than `vi.waitFor`'s second. */
const CARD_LOAD_TIMEOUT = 5000;

/** Focuses the reference and waits for the card, which loads on first open. */
async function open(fixture: ComponentFixture<RichTextView>): Promise<void> {
  tabStop(fixture)?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  await vi.waitFor(
    () => {
      fixture.detectChanges();
      expect(card()?.textContent).toContain('A roaring blast of fire');
    },
    { timeout: CARD_LOAD_TIMEOUT },
  );
}

function renderFetching(load: (id: ContentId) => Promise<EntryPreview | undefined>): ComponentFixture<RichTextView> {
  TestBed.configureTestingModule({
    providers: [
      provideRichTextTesting(),
      provideEntryPreviews({
        preview: (): undefined => undefined,
        load,
        target: (): LinkTarget => ['/content', 'spell', 'fireball'],
      }),
    ],
  });
  const fixture = TestBed.createComponent(RichTextView);
  fixture.componentRef.setInput('text', REFERENCE);
  fixture.detectChanges();

  return fixture;
}

/** Renders the reference over `loader` and opens its card. */
async function openFetching(loader: FakeLoader): Promise<ComponentFixture<RichTextView>> {
  const fixture = renderFetching(loader.load);
  await focus(fixture);

  return fixture;
}

async function focus(fixture: ComponentFixture<RichTextView>): Promise<void> {
  tabStop(fixture)?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  await vi.waitFor(() => {
    fixture.detectChanges();
    expect(card()).not.toBeNull();
  });
}

/** A fetch that answers each call with the next outcome it holds, the last one again once they run out, and records what it was asked for. */
class FakeLoader {
  public readonly asked: Array<ContentId> = [];
  private readonly outcomes: ReadonlyArray<() => Promise<EntryPreview | undefined>>;

  public constructor(...outcomes: ReadonlyArray<() => Promise<EntryPreview | undefined>>) {
    this.outcomes = outcomes;
  }

  public readonly load = async (id: ContentId): Promise<EntryPreview | undefined> => {
    const outcome = this.outcomes[Math.min(this.asked.length, this.outcomes.length - 1)];
    this.asked.push(id);

    return outcome?.();
  };
}

/** Waits for the open card to show `text`. */
async function expectCardText(fixture: ComponentFixture<RichTextView>, text: string): Promise<void> {
  await vi.waitFor(() => {
    fixture.detectChanges();
    expect(card()?.textContent).toContain(text);
  });
}

/** Presses Escape on the reference and waits for the card to go. */
async function close(fixture: ComponentFixture<RichTextView>): Promise<void> {
  tabStop(fixture)?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await vi.waitFor(() => {
    fixture.detectChanges();
    expect(card()).toBeNull();
  });
}

describe('content preview', () => {
  it('opens a preview of the entry when its reference is focused', async () => {
    const fixture = render(true);
    await open(fixture);
    expect(card()?.textContent).toContain('Fireball');
    expect(card()?.textContent).toContain('Level 3');
    expect(card()?.textContent).toContain('Concentrate');
    expect(card()?.textContent).toContain('Player Core');
  });

  it('shows only the opening of the description', async () => {
    const fixture = render(true);
    await open(fixture);
    expect(card()?.textContent).not.toContain('Heightened');
  });

  it('leaves a reference to an unknown entry as plain text', () => {
    const fixture = render(false);
    expect(tabStop(fixture)).toBeNull();
    expect(card()).toBeNull();
  });

  describe('an entry the page fetches on first open', () => {
    it('fetches nothing until the card opens, then shows a skeleton and the entry with a link to it', async () => {
      const pending = Promise.withResolvers<EntryPreview | undefined>();
      const loader = new FakeLoader(async () => pending.promise);
      const fixture = renderFetching(loader.load);
      expect(loader.asked).toStrictEqual([]);
      await focus(fixture);
      expect(card()?.querySelector('fr-skeleton')).not.toBeNull();
      pending.resolve(FIREBALL_PREVIEW);
      await expectCardText(fixture, 'A roaring blast of fire');
      expect(card()?.querySelector('a')?.getAttribute('href')).toBe('/content/spell/fireball');
    });

    it('says in the card when the fetch fails, and tries again when it reopens', async () => {
      const loader = new FakeLoader(
        async () => {
          throw new Error('offline');
        },
        async () => FIREBALL_PREVIEW,
      );

      const fixture = await openFetching(loader);
      await expectCardText(fixture, 'could not be loaded');
      await close(fixture);
      await focus(fixture);
      await expectCardText(fixture, 'A roaring blast of fire');
      expect(loader.asked).toHaveLength(2);
    });

    it('opens again while loading without fetching again', async () => {
      const pending = Promise.withResolvers<EntryPreview | undefined>();
      const loader = new FakeLoader(async () => pending.promise);
      const fixture = await openFetching(loader);
      const element = tabStop(fixture);
      element?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      element?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      await settled();
      pending.resolve(FIREBALL_PREVIEW);
      await expectCardText(fixture, 'A roaring blast of fire');
      expect(loader.asked).toHaveLength(1);
    });

    it('fetches again when it reopens after the entry was not found', async () => {
      const loader = new FakeLoader(
        async () => undefined,
        async () => FIREBALL_PREVIEW,
      );

      const fixture = await openFetching(loader);
      await expectCardText(fixture, 'not in the content');
      await close(fixture);
      await focus(fixture);
      await expectCardText(fixture, 'A roaring blast of fire');
      expect(loader.asked).toHaveLength(2);
    });

    it('never shows the result of an entry the card has since changed away from', async () => {
      const first = Promise.withResolvers<EntryPreview | undefined>();

      const loader = new FakeLoader(
        async () => first.promise,
        async () => CLUMSY_PREVIEW,
      );

      TestBed.configureTestingModule({
        providers: [
          provideRichTextTesting(),
          provideEntryPreviews({ preview: (): undefined => undefined, load: loader.load }),
        ],
      });
      const fixture = TestBed.createComponent(Host);
      fixture.detectChanges();
      // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
      const element = (fixture.nativeElement as HTMLElement).querySelector('#trigger');
      element?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(loader.asked).toHaveLength(1);
      });
      fixture.componentInstance.entry.set(OTHER);
      fixture.detectChanges();
      first.resolve(FIREBALL_PREVIEW);
      await settled();
      fixture.detectChanges();
      expect(card()?.textContent).not.toContain('A roaring blast of fire');
    });

    it('says so when the entry does not exist', async () => {
      const loader = new FakeLoader(async () => undefined);
      const fixture = await openFetching(loader);
      await expectCardText(fixture, 'not in the content');
      expect(loader.asked).toHaveLength(1);
    });
  });

  describe('a mention of a valued condition that names a value', () => {
    const MENTION = RichText.parse([{ type: 'paragraph', content: [{ type: 'ref', id: OTHER, label: 'Clumsy 2' }] }]);

    const NOT_HELD: EntryPreview = {
      ...CLUMSY_NOT_HELD_PREVIEW,
      valued: true,
      endings: [
        {
          kind: 'check',
          text: RichText.parse([{ type: 'paragraph', content: [{ type: 'text', text: 'A flat check.' }] }]),
          dc: 10,
          dcByValue: true,
          against: [],
        },
      ],
    };

    async function mention(preview: EntryPreview): Promise<ComponentFixture<RichTextView>> {
      TestBed.configureTestingModule({
        providers: [provideRichTextTesting(), provideEntryPreviews({ preview: (): EntryPreview => preview })],
      });
      const fixture = TestBed.createComponent(RichTextView);
      fixture.componentRef.setInput('text', MENTION);
      fixture.detectChanges();
      tabStop(fixture)?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(card()?.textContent).toContain('A flat check.');
      });

      return fixture;
    }

    it('works the DC out at the value the mention names', async () => {
      await mention(NOT_HELD);

      expect(card()?.textContent).toContain('DC 12');
    });

    it("keeps the character's own value when the reader holds the condition", async () => {
      await mention({ ...NOT_HELD, value: ConditionValue.parse(3) });

      expect(card()?.textContent).toContain('DC 10');
    });
  });
});
