import { computed, inject, Injectable, linkedSignal, signal } from '@angular/core';
import type { Signal } from '@angular/core';
import {
  CharacterContract,
  CharacterPatchField,
  CharacterPortraitContract,
  DEFAULT_SHEET_MODE,
} from '@pioneer/character/domain';
import type {
  Character,
  CharacterId,
  CharacterLanguages,
  CharacterPatch,
  CharacterSheet,
  CharacterSlot,
  ClearedPick,
  CreateCharacterBody,
  LoreName,
  OverrideAuthor,
  PatchedCharacterSheet,
  PortraitFull,
  PortraitThumb,
  SheetDeity,
  SheetMode,
  SheetModeChoice,
} from '@pioneer/character/domain';
import { PathbuilderImportContract } from '@pioneer/interop/pathbuilder';
import type { CharacterImportReport, PathbuilderFileJson } from '@pioneer/interop/pathbuilder';
import { PioneerExportContract, PioneerImportContract } from '@pioneer/interop/pioneer';
import type { PioneerCharacterFile, PioneerFileJson, PioneerImportPreview } from '@pioneer/interop/pioneer';
import type { ChoiceValue } from '@pioneer/rules/rule-elements';
import type { SlotKey } from '@pioneer/rules/sdk';
import { ApiClient, ApiError } from '@pioneer/shared/web';
import { injectMutation, injectQuery, QueryClient } from '@tanstack/angular-query-experimental';

import { characterKeys } from './character-query-keys';
import { EditTracker } from './edit-tracker';
import type { SaveState } from './edit-tracker';
import { readSheet } from './sheet-bundle-seed';

export { characterKeys } from './character-query-keys';

/** A switch of the character's sheet to another tab. */
interface SheetModeSwitch {
  readonly id: CharacterId;
  readonly mode: SheetMode;
}

/**
 * Server state for the character feature, cached by TanStack Query. Queries are regions' data; commands update the
 * cache so only the regions that changed refresh. The UI owns each command's pending/success/error state
 * (`fr-async-*`, `InlineEdit`). Provided per route.
 */
@Injectable()
export class CharacterStore {
  readonly #api = inject(ApiClient);
  readonly #client = inject(QueryClient);
  readonly #selectedId = signal<CharacterId | undefined>(undefined);
  readonly #importReports = signal<ReadonlyMap<CharacterId, CharacterImportReport>>(new Map());
  readonly #cleared = signal<ReadonlyArray<ClearedPick>>([]);
  readonly #edits = new EditTracker(this.#selectedId.asReadonly());

  readonly #selected = injectQuery(() => {
    const id = this.#selectedId();

    return {
      queryKey: characterKeys.detail(id),
      queryFn: async (): Promise<CharacterSheet> => {
        if (id === undefined) {
          throw new Error('No character selected');
        }

        return readSheet(this.#api, this.#client, id);
      },
      enabled: id !== undefined,
    };
  });

  /**
   * The open character's sheet as the cache holds it: follows the query, and is set directly on writes so the next
   * save sees the new version at once, not after TanStack's next notify.
   */
  readonly #current = linkedSignal(() => this.#selected.data());

  /** The open character; `undefined` while loading. */
  public readonly selected: Signal<Character | undefined> = computed(() => this.#current()?.character);

  /** Every slot of the open character with its status, as the server read it; `undefined` while loading. */
  public readonly slots: Signal<ReadonlyArray<CharacterSlot> | undefined> = computed(() => this.#current()?.slots);

  /** The open character's languages, as the server read them; `undefined` while loading. */
  public readonly languages: Signal<CharacterLanguages | undefined> = computed(() => this.#current()?.languages);
  /** The open character's deity, as the server read it; `undefined` with none, or while loading. */
  public readonly deity: Signal<SheetDeity | undefined> = computed(() => this.#current()?.deity);
  public readonly authors: Signal<ReadonlyArray<OverrideAuthor> | undefined> = computed(() => this.#current()?.authors);

  readonly #sheetMode = injectQuery(() => {
    const id = this.#selectedId();

    return {
      queryKey: characterKeys.sheetMode(id),
      queryFn: async (): Promise<SheetModeChoice> => {
        if (id === undefined) {
          throw new Error('No character selected');
        }

        return this.#api.call(CharacterContract.sheetMode, { params: { id }, body: undefined });
      },
      enabled: id !== undefined,
      // A preference that can't be read falls back to the default at once, rather than holding the sheet up.
      retry: false,
    };
  });

  /**
   * The tab the user last had open on the open character's sheet, once known: `undefined` while it loads, and the
   * default tab when none is remembered or it could not be read, since a lost preference shouldn't hold up the sheet.
   */
  public readonly rememberedSheetMode: Signal<SheetMode | undefined> = computed(() => {
    if (this.#sheetMode.isError()) {
      return DEFAULT_SHEET_MODE;
    }

    const choice = this.#sheetMode.data();

    return choice === undefined ? undefined : (choice.mode ?? DEFAULT_SHEET_MODE);
  });

  readonly #setSheetMode = injectMutation(() => ({
    mutationFn: async ({ id, mode }: SheetModeSwitch): Promise<SheetModeChoice> =>
      this.#api.call(CharacterContract.setSheetMode, { params: { id }, body: { mode } }),
    onMutate: ({ id, mode }: SheetModeSwitch): void => {
      this.#client.setQueryData<SheetModeChoice>(characterKeys.sheetMode(id), { mode });
    },
    // The tab is a display preference: a failed save is dropped, and the next switch tries again.
    onError: async (_error: Error, { id }: SheetModeSwitch): Promise<void> =>
      this.#client.invalidateQueries({ queryKey: characterKeys.sheetMode(id), refetchType: 'none' }),
  }));

  /** Remembers `mode` as the open character's tab, unless it already is; the page doesn't wait for it. */
  public rememberSheetMode(mode: SheetMode): void {
    const id = this.#selectedId();

    if (id === undefined || this.#sheetMode.data()?.mode === mode) {
      return;
    }

    this.#setSheetMode.mutate({ id, mode });
  }

  /** How the open character's edits stand: saving while any is in flight, else whether one failed. */
  public readonly saveState: Signal<SaveState> = this.#edits.state;

  /**
   * Sends the open character's latest failed edit again, against its current version; nothing after a conflict.
   */
  public async retry(): Promise<void> {
    const failed = this.#edits.failed();

    if (failed === undefined || failed.conflict) {
      return;
    }

    await this.patch(failed.patch);
  }

  public select(id: CharacterId): void {
    if (id !== this.#selectedId()) {
      this.#cleared.set([]);
    }

    this.#selectedId.set(id);
  }

  public async create(body: CreateCharacterBody): Promise<Character> {
    // The sheet isn't seeded: the server reads its slots on the sheet's first fetch.
    const character = await this.#api.call(CharacterContract.create, { params: {}, body });
    // Stale, not refetched now: the list refetches when it is next shown, so navigation isn't held up.
    await this.#client.invalidateQueries({ queryKey: characterKeys.list(), refetchType: 'none' });

    return character;
  }

  /**
   * A new character from a Pathbuilder export (`raw`, the export as pasted). The server reads it again. Its import
   * report is kept for the sheet until dismissed; it is held here, not stored, so a reload drops it.
   */
  public async importPathbuilder(raw: PathbuilderFileJson): Promise<Character> {
    const { character, report } = await this.#api.call(PathbuilderImportContract.import, { params: {}, body: raw });
    this.#importReports.update((reports) => new Map(reports).set(character.id, report));
    await this.#client.invalidateQueries({ queryKey: characterKeys.list(), refetchType: 'none' });

    return character;
  }

  /** The open character as a Pioneer character file, as the server wrote it; refused when none is open. */
  public async exportPioneer(): Promise<PioneerCharacterFile> {
    const id = this.#selectedId();

    if (id === undefined) {
      throw new Error('No character selected');
    }

    return this.#api.call(PioneerExportContract.export, { params: { id }, body: undefined });
  }

  /** What importing a Pioneer character file would make and what in it no loaded pack has; saves nothing. */
  public async previewPioneerImport(raw: PioneerFileJson): Promise<PioneerImportPreview> {
    return this.#api.call(PioneerImportContract.preview, { params: {}, body: raw });
  }

  /** A new character from a Pioneer character file (`raw`, the file as read). The server reads it again. */
  public async importPioneer(raw: PioneerFileJson): Promise<Character> {
    const character = await this.#api.call(PioneerImportContract.import, { params: {}, body: raw });
    await this.#client.invalidateQueries({ queryKey: characterKeys.list(), refetchType: 'none' });

    return character;
  }

  /** The open character's import report, until dismissed; `undefined` for one that wasn't just imported. */
  public readonly importReport: Signal<CharacterImportReport | undefined> = computed(() => {
    const id = this.#selectedId();

    return id === undefined ? undefined : this.#importReports().get(id);
  });

  public dismissImportReport(): void {
    const id = this.#selectedId();

    if (id === undefined) {
      return;
    }

    this.#importReports.update((reports) => {
      const next = new Map(reports);
      next.delete(id);

      return next;
    });
  }

  /**
   * The picks the last edit cleared because a slot they are within changed (a heritage of the old ancestry), until
   * dismissed or the next edit. Held here, not stored: the server reports them once.
   */
  public readonly cleared: Signal<ReadonlyArray<ClearedPick>> = this.#cleared.asReadonly();

  public dismissCleared(): void {
    this.#cleared.set([]);
  }

  /** Reads the open character again, after a play edit changed its inventory on the server. */
  public async reload(): Promise<void> {
    const id = this.#selectedId();

    if (id !== undefined) {
      await this.#client.invalidateQueries({ queryKey: characterKeys.detail(id) });
      this.#current.set(this.#client.getQueryData<CharacterSheet>(characterKeys.detail(id)));
    }
  }

  /**
   * One edit. On success the cached sheet becomes the server's new version, slots read again. Counted while in flight,
   * and kept when it fails, for the header's save state and Retry.
   */
  public async patch(patch: CharacterPatch): Promise<void> {
    const current = this.selected();

    if (current === undefined) {
      throw new Error('No character selected');
    }

    const edit = this.#edits.begin(current.id, patch);

    try {
      await this.#send(current, patch);
      this.#edits.saved(edit);
    } catch (error) {
      this.#edits.failedWith(edit, error instanceof ApiError && error.isConflict);
      throw error;
    }
  }

  async #send(current: Character, patch: CharacterPatch): Promise<void> {
    // A notice describes the last edit only: any new edit, saved or refused, retires it.
    this.#cleared.set([]);

    try {
      const saved = await this.#api.call(CharacterContract.patch, {
        params: { id: current.id },
        body: { expectedVersion: current.version, patch },
      });

      this.#saved(saved);
      // The list shows names and levels; mark it stale without refetching the sheet.
      await this.#client.invalidateQueries({ queryKey: characterKeys.list(), refetchType: 'none' });
    } catch (error) {
      if (error instanceof ApiError && error.isConflict) {
        // Someone else saved first: pull their version so every field re-syncs.
        await this.#client.invalidateQueries({ queryKey: characterKeys.detail(current.id) });
        this.#current.set(this.#client.getQueryData<CharacterSheet>(characterKeys.detail(current.id)));
      }

      throw error;
    }
  }

  /** The cached sheet becomes the server's answer to an edit, and its cleared picks the ones to show. */
  #saved({ cleared, ...sheet }: PatchedCharacterSheet): void {
    this.#client.setQueryData(characterKeys.detail(sheet.character.id), sheet);
    this.#current.set(sheet);
    this.#cleared.set(cleared);
  }

  /** Stores the images as the open character's portrait, which the sheet then shows. A failure is thrown for the caller to say. */
  public async setPortrait(images: { readonly full: PortraitFull; readonly thumb: PortraitThumb }): Promise<void> {
    const current = this.#openCharacter();

    const saved = await this.#api.call(CharacterPortraitContract.setPortrait, {
      params: { id: current.id },
      body: { expectedVersion: current.version, ...images },
    });

    await this.#afterPortrait(saved);
  }

  /** Removes the open character's portrait, back to the empty circle. */
  public async removePortrait(): Promise<void> {
    const current = this.#openCharacter();

    const saved = await this.#api.call(CharacterPortraitContract.removePortrait, {
      params: { id: current.id },
      query: { expectedVersion: current.version },
      body: undefined,
    });

    await this.#afterPortrait(saved);
  }

  #openCharacter(): Character {
    const current = this.selected();

    if (current === undefined) {
      throw new Error('No character selected');
    }

    return current;
  }

  async #afterPortrait(saved: PatchedCharacterSheet): Promise<void> {
    this.#saved(saved);
    await this.#client.invalidateQueries({ queryKey: characterKeys.list(), refetchType: 'none' });
  }

  /** Picks `selection` in `slot`, a custom Lore with the name the player gave it. The server refuses a slot the character has at no level, or an option it doesn't offer. */
  public async selectSlot(slot: SlotKey, selection: ChoiceValue, loreName?: LoreName): Promise<void> {
    const named = loreName === undefined ? {} : { loreName };
    await this.patch({ field: CharacterPatchField.SelectSlot, slot, selection, ...named });
  }

  /** Empties `slot`, keeping every other pick. */
  public async clearSlot(slot: SlotKey): Promise<void> {
    await this.patch({ field: CharacterPatchField.ClearSlot, slot });
  }
}
