import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { Skull } from 'lucide';
import { describe, expect, it } from 'vitest';

import { MeterTone } from '../../feedback/meter/meter-tone';
import type { ComponentInputs } from '../../testing/component-inputs';
import { provideFrontierI18nTesting } from '../../testing/provide-frontier-i18n-testing';
import { AvatarDarkness, AvatarVignette, CharacterAvatar } from './character-avatar.component';
import type { AvatarRing } from './character-avatar.component';
import { ringGlyph } from './ring-glyph';

const PORTRAIT = 'https://example.test/seelah.webp';
const RING: AvatarRing = { fillShare: 0.6, extraShare: 0, tone: MeterTone.Success, label: 'Twelve of twenty' };

// A host is the only way to project badges into the avatar.
@Component({
  selector: 'fr-character-avatar-host',
  imports: [CharacterAvatar],
  // oxlint-disable-next-line @angular-eslint/component-max-inline-declarations
  template: `
    <fr-character-avatar name="Seelah">
      <span frCharacterAvatarStart>start</span>
      <span frCharacterAvatarEnd>end</span>
    </fr-character-avatar>
  `,
})
class BadgeHost {}

async function render(inputs: ComponentInputs<CharacterAvatar>): Promise<ComponentFixture<CharacterAvatar>> {
  TestBed.configureTestingModule({ providers: [provideFrontierI18nTesting()] });
  const fixture = TestBed.createComponent(CharacterAvatar);

  for (const [name, value] of Object.entries({ name: 'Seelah', ...inputs })) {
    fixture.componentRef.setInput(name, value);
  }

  await fixture.whenStable();

  return fixture;
}

function host(fixture: ComponentFixture<CharacterAvatar>): HTMLElement {
  // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
  return fixture.nativeElement as HTMLElement;
}

function arcs(fixture: ComponentFixture<CharacterAvatar>): ReadonlyArray<SVGSVGElement> {
  return [...host(fixture).querySelectorAll<SVGSVGElement>('fr-icon svg.size-full')];
}

type Span = readonly [start: number, end: number];

interface ClampCase extends Pick<AvatarRing, 'fillShare' | 'extraShare'> {
  readonly fillSpan: Span;
  readonly extraSpan: Span;
}

/** The outline of the first band drawn in an arc's icon, if any. */
function drawn(svg: SVGSVGElement | undefined): string | undefined {
  return svg?.querySelector('path')?.getAttribute('d') ?? undefined;
}

/** The outline `ringGlyph` gives a span: none for an empty one. */
function outline([start, end]: Span): string | undefined {
  const path = ringGlyph(start, end)[0]?.[1]['d'];

  return path === undefined ? undefined : String(path);
}

describe(CharacterAvatar, () => {
  it('shows the picture clipped to a circle, with the name written once', async () => {
    const fixture = await render({ src: PORTRAIT });
    expect(host(fixture).querySelector('img')?.getAttribute('alt')).toBe('');
    expect(host(fixture).querySelector('.clip-circle')).not.toBeNull();
    expect(host(fixture).textContent).toContain('Seelah');
  });

  it('falls back to initials without a picture', async () => {
    const fixture = await render({ name: 'Seelah of the Dawn' });
    expect(host(fixture).querySelector('img')).toBeNull();
    expect(host(fixture).querySelector('.clip-circle')?.textContent.trim()).toBe('SD');
  });

  it('draws no ring, overlay or cue by default', async () => {
    const fixture = await render({});
    expect(host(fixture).querySelector('svg')).toBeNull();
    expect(host(fixture).querySelector('[class*="vignette-"]')).toBeNull();
    expect(host(fixture).querySelector('[class*="darkness-"]')).toBeNull();
  });

  it('draws the ring through fr-icon, named once for screen readers', async () => {
    const fixture = await render({ ring: RING });
    const svgs = arcs(fixture);
    expect(svgs).toHaveLength(3);
    expect(svgs[0]?.querySelector('title')?.textContent).toBe('Twelve of twenty');
    expect(svgs[1]?.querySelector('title')).toBeNull();
  });

  it('draws the fill in the meter tone and the extra in the info tone', async () => {
    const fixture = await render({ ring: { ...RING, extraShare: 0.2, tone: MeterTone.Warning } });
    const [track, fill, extra] = arcs(fixture);
    expect(track?.classList).toContain('text-fg-subtle');
    expect(fill?.classList).toContain('text-warning-fg');
    expect(extra?.classList).toContain('text-info-fg');
  });

  it('draws no fill for a ring with nothing in it', async () => {
    const fixture = await render({ ring: { ...RING, fillShare: 0 } });
    expect(arcs(fixture)[1]?.querySelector('path')).toBeNull();
  });

  it.each<ClampCase>([
    { fillShare: 1.4, extraShare: 0, fillSpan: [0, 1], extraSpan: [1, 1] },
    { fillShare: 0.9, extraShare: 0.4, fillSpan: [0, 0.9], extraSpan: [0.9, 1] },
    { fillShare: -0.2, extraShare: 0.3, fillSpan: [0, 0], extraSpan: [0, 0.3] },
  ])('keeps the ring inside its track for %j', async ({ fillShare, extraShare, fillSpan, extraSpan }) => {
    const fixture = await render({ ring: { ...RING, fillShare, extraShare } });
    const [, fill, extra] = arcs(fixture);
    expect(drawn(fill)).toBe(outline(fillSpan));
    expect(drawn(extra)).toBe(outline(extraSpan));
  });

  it('lays the vignette, splatter and darkness steps over the portrait', async () => {
    const fixture = await render({ vignette: AvatarVignette.Heavy, darkness: AvatarDarkness.Dark });
    expect(host(fixture).querySelector('.vignette-heavy')).not.toBeNull();
    expect(host(fixture).querySelector('.splatter-heavy')).not.toBeNull();
    expect(host(fixture).querySelector('.darkness-dark')).not.toBeNull();
  });

  it('hides the overlays under forced colours and keeps the cue', async () => {
    const fixture = await render({ vignette: AvatarVignette.Full, cue: { icon: Skull, label: 'Dying' } });

    for (const overlay of host(fixture).querySelectorAll('[class*="vignette-"], [class*="splatter-"]')) {
      expect(overlay.classList).toContain('forced-colors:hidden');
    }

    expect(host(fixture).querySelector('fr-icon svg title')?.textContent).toBe('Dying');
  });

  it('projects badges into the top corners', async () => {
    TestBed.configureTestingModule({ providers: [provideFrontierI18nTesting()] });
    const fixture = TestBed.createComponent(BadgeHost);
    await fixture.whenStable();
    // SAFETY: a rendered component's host element is always an HTMLElement under the DOM test environment; nativeElement is typed any.
    const corners = (fixture.nativeElement as HTMLElement).querySelectorAll('.-top-2xs');
    const [start, end] = corners;
    expect(start?.textContent.trim()).toBe('start');
    expect(end?.textContent.trim()).toBe('end');
  });
});
