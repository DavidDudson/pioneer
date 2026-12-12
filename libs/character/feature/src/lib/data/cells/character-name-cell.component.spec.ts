import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CharacterId, CharacterName, PortraitStamp } from '@pioneer/character/domain';
import type { Character } from '@pioneer/character/domain';
import { frontierMessages } from '@pioneer/frontier';
import { provideI18n } from '@pioneer/shared/web';
import { describe, expect, it } from 'vitest';

import { CharacterNameCell } from './character-name-cell.component';

const KYRA = CharacterId.parse('11111111-1111-4111-8111-111111111111');

type Entity = Pick<Character, 'id' | 'name' | 'document'>;

/** Kyra as the list holds her, with the portrait stamp of the upload when she has one. */
function kyra(portrait: number | undefined): Entity {
  // SAFETY: the cell reads only the portrait of the document.
  const document = {
    portrait: portrait === undefined ? undefined : PortraitStamp.parse(portrait),
  } as Character['document'];

  return { id: KYRA, name: CharacterName.parse('Kyra'), document };
}

async function render(entity: Entity): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideI18n({ en: async () => frontierMessages })],
  });
  const fixture = TestBed.createComponent(CharacterNameCell);
  fixture.componentRef.setInput('entity', entity);
  await fixture.whenStable();
  const host: unknown = fixture.nativeElement;

  if (!(host instanceof HTMLElement)) {
    throw new TypeError('Expected the fixture to render an element');
  }

  return host;
}

describe(CharacterNameCell, () => {
  it('loads the thumbnail, not the full portrait, of a character that has one', async () => {
    const cell = await render(kyra(1_792_000_000_000));

    expect(cell.querySelector('img')?.getAttribute('src')).toBe(
      '/api/characters/11111111-1111-4111-8111-111111111111/portrait/thumb?v=1792000000000',
    );
  });

  it('shows the initials and requests no image for a character with none', async () => {
    const cell = await render(kyra(undefined));

    expect([cell.querySelectorAll('img').length, cell.querySelector('fr-avatar')?.textContent.trim()]).toStrictEqual([
      0,
      'K',
    ]);
  });
});
