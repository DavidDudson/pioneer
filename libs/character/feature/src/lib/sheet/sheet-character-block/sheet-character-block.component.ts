import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  CHARACTER_LEVEL_MAX,
  CHARACTER_LEVEL_MIN,
  CharacterLevel,
  CharacterPatchField,
  DEATH_VALUE_MAX,
  portraitPath,
  PortraitVariant,
} from '@pioneer/character/domain';
import {
  Badge,
  Button,
  InlineEditor,
  InlineField,
  Modal,
  NumberInput,
  Skeleton,
  Stack,
  Surface,
  Text,
} from '@pioneer/frontier';
import { ConditionBadge, VitalsAvatar } from '@pioneer/rules/ui';
import { API_BASE_URL } from '@pioneer/shared/web';

import { injectContentRegistry } from '../../data/content-registry-query';
import { PlayStore } from '../../data/play-store';
import { CONDITION_CONTENT_KINDS, conditionSlugs } from '../sheet-conditions';
import { sheetField } from '../sheet-field';
import { SheetHitPointsFigure } from '../sheet-hit-points-figure/sheet-hit-points-figure.component';
import { hitPointsView } from '../sheet-hit-points/hit-points-view';
import { SheetHitPoints } from '../sheet-hit-points/sheet-hit-points.component';
import { SheetPortraitControls } from '../sheet-portrait-controls/sheet-portrait-controls.component';
import { SheetState } from '../sheet-state';

/**
 * The character at the left of the sheet's header: the same avatar the party shows (#1743), with its Hit Point arc,
 * wounds, death track and the worst of its conditions, and the "Level 11 Goloma Animist" line below it. Pressing the
 * avatar opens the Hit Points modal, which also holds the level editor; the avatar shows the character's portrait, which a
 * button under it uploads (any picture, cropped square) or removes; the level shows as a badge at the avatar's
 * top right. The name is
 * the avatar's own; the page header keeps it as the page's heading for screen readers.
 */
@Component({
  selector: 'pio-sheet-character-block',
  imports: [
    Badge,
    Button,
    ConditionBadge,
    InlineField,
    Modal,
    NumberInput,
    SheetHitPoints,
    SheetHitPointsFigure,
    SheetPortraitControls,
    Skeleton,
    Stack,
    Surface,
    Text,
    TranslocoPipe,
    VitalsAvatar,
    InlineEditor,
  ],
  templateUrl: './sheet-character-block.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
})
export class SheetCharacterBlock {
  readonly #apiBase = inject(API_BASE_URL);
  readonly #play = inject(PlayStore);
  readonly #registry = injectContentRegistry(CONDITION_CONTENT_KINDS);

  protected readonly sheet = inject(SheetState);
  protected readonly character = this.sheet.character;
  protected readonly identity = this.sheet.identity;
  protected readonly levelMin = CHARACTER_LEVEL_MIN;
  protected readonly levelMax = CHARACTER_LEVEL_MAX;
  protected readonly level = sheetField<number>(this.sheet.character, {
    read: (character) => character.level,
    empty: CHARACTER_LEVEL_MIN,
    schema: CharacterLevel,
    save: async (value) =>
      this.sheet.store.patch({ field: CharacterPatchField.Level, value: CharacterLevel.parse(value) }),
  });
  /** The portrait as an image address, or undefined for the empty circle. */
  protected readonly portrait = computed((): string | undefined => {
    const character = this.character();
    const stamp = character?.document.portrait;

    return character === undefined || stamp === undefined
      ? undefined
      : `${this.#apiBase}${portraitPath(character.id, PortraitVariant.Full, stamp)}`;
  });
  /** Whether the Hit Points modal is open. */
  protected readonly open = signal(false);

  protected readonly hp = computed(() => hitPointsView(this.sheet.maxHitPoints(), this.#play.play.data()?.play.hp));
  /** The dying value, a dead character at the highest; undefined while not dying. */
  protected readonly failedSaves = computed(() => {
    const play = this.#play.play.data()?.play;

    if (play === undefined) {
      return undefined;
    }

    if (play.dead) {
      return DEATH_VALUE_MAX;
    }

    return play.dying > 0 ? play.dying : undefined;
  });
  protected readonly conditions = computed((): ReadonlyArray<string> => {
    const registry = this.#registry.data();
    const play = this.#play.play.data()?.play;

    return registry === undefined || play === undefined ? [] : conditionSlugs(registry, play);
  });
}
