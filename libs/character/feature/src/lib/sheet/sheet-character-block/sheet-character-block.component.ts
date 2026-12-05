import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import {
  CHARACTER_LEVEL_MAX,
  CHARACTER_LEVEL_MIN,
  CharacterLevel,
  CharacterPatchField,
  CharacterPortrait,
  DEATH_VALUE_MAX,
  PortraitProblem,
  portraitProblem,
} from '@pioneer/character/domain';
import {
  Alert,
  Badge,
  Button,
  ButtonVariant,
  FileButton,
  FileReadAs,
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

import { injectContentRegistry } from '../../data/content-registry-query';
import { PlayStore } from '../../data/play-store';
import { CONDITION_CONTENT_KINDS, conditionSlugs } from '../sheet-conditions';
import { sheetField } from '../sheet-field';
import { hitPointsView } from '../sheet-hit-points/hit-points-view';
import { SheetHitPoints } from '../sheet-hit-points/sheet-hit-points.component';
import { SheetState } from '../sheet-state';

/** The message each reason a file is not a portrait is told with, spelled out so the key check sees it. */
const PORTRAIT_PROBLEM_MESSAGES = {
  [PortraitProblem.NotPng]: 'character.sheet.portrait.notPng',
  [PortraitProblem.NotSquare]: 'character.sheet.portrait.notSquare',
  [PortraitProblem.TooLarge]: 'character.sheet.portrait.tooLarge',
} as const satisfies Readonly<Record<PortraitProblem, string>>;

/**
 * The character at the left of the sheet's header: the same avatar the party shows (#1743), with its Hit Point arc,
 * wounds, death track and the worst of its conditions, and the "Level 11 Goloma Animist" line below it. Pressing the
 * avatar opens the Hit Points modal, which also holds the level editor; the avatar shows the character's portrait, which a
 * button under it uploads (a square PNG) or removes; the level shows as a badge at the avatar's
 * top right. The name is
 * the avatar's own; the page header keeps it as the page's heading for screen readers.
 */
@Component({
  selector: 'pio-sheet-character-block',
  imports: [
    Alert,
    Badge,
    Button,
    ConditionBadge,
    FileButton,
    InlineField,
    Modal,
    NumberInput,
    SheetHitPoints,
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
  protected readonly base64 = FileReadAs.Base64;
  protected readonly ghost = ButtonVariant.Ghost;
  /** Why the last file chosen was not taken as the portrait; undefined once one is, or none was chosen. */
  protected readonly problem = signal<PortraitProblem | undefined>(undefined);
  protected readonly problemMessage = computed(() => {
    const problem = this.problem();

    return problem === undefined ? undefined : PORTRAIT_PROBLEM_MESSAGES[problem];
  });
  /** The portrait as an image address, or undefined for the empty circle. */
  protected readonly portrait = computed((): string | undefined => {
    const portrait = this.character()?.document.portrait;

    return portrait === undefined ? undefined : `data:image/png;base64,${portrait}`;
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

  /** Takes the file chosen, as base64, as the portrait when it is a square PNG within the size cap; says why when not. */
  protected async upload(base64: string): Promise<void> {
    const problem = portraitProblem(base64);
    this.problem.set(problem);

    if (problem === undefined) {
      await this.#savePortrait(CharacterPortrait.parse(base64));
    }
  }

  /** Back to the empty circle. */
  protected async remove(): Promise<void> {
    this.problem.set(undefined);
    await this.#savePortrait(undefined);
  }

  async #savePortrait(value: CharacterPortrait | undefined): Promise<void> {
    try {
      await this.sheet.store.patch({ field: CharacterPatchField.SetPortrait, value });
    } catch {
      // The header's save status says the edit failed and offers to retry it.
    }
  }
}
