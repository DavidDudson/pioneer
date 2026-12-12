import { DOCUMENT, inject, Injectable, InjectionToken, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import {
  BodyFont,
  BodyFontSchema,
  DistanceUnit,
  DistanceUnitSchema,
  LocaleSchema,
  MonoFont,
  MonoFontSchema,
  SOURCE_LOCALE,
  textDirection,
} from '@pioneer/shared/kernel';
import type { Locale } from '@pioneer/shared/kernel';
import { firstValueFrom } from 'rxjs';
import * as z from 'zod';

import { FontStylesheets } from './font-stylesheets';

const STORAGE_KEY = 'pioneer.locale';

/** Where a signed-out visitor's own language choice lives (ADR-0013); the account cache above is never written for them. */
const VISITOR_STORAGE_KEY = 'pioneer.locale.visitor';

/** The choices a signed-in user made; a field left out shows the default. */
export interface DisplayChoices {
  readonly ui?: Locale | undefined;
  readonly content?: Locale | undefined;
  readonly distanceUnit?: DistanceUnit | undefined;
  readonly bodyFont?: BodyFont | undefined;
  readonly monoFont?: MonoFont | undefined;
}

/** The cache as stored; each field is checked on its own, so one unknown value loses only itself. */
const CachedChoices = z
  .object({
    ui: z.unknown(),
    content: z.unknown(),
    distanceUnit: z.unknown(),
    bodyFont: z.unknown(),
    monoFont: z.unknown(),
  })
  .partial();

/** Where the signed-in user's choices are cached between visits; `undefined` when storage is blocked. */
export const PREFERENCE_STORAGE = new InjectionToken<Storage | undefined>('PREFERENCE_STORAGE', {
  providedIn: 'root',
  factory: (): Storage | undefined => {
    try {
      return inject(DOCUMENT).defaultView?.localStorage;
    } catch {
      // Storage access throws when the browser blocks it (privacy settings, sandboxed frames).
      return undefined;
    }
  },
});

/** The first of the browser's preferred languages (its `Accept-Language`) that Pioneer ships, or `undefined`. */
function readBrowserLocale(document: Document): Locale | undefined {
  for (const tag of document.defaultView?.navigator.languages ?? []) {
    const parsed = LocaleSchema.safeParse(tag.split('-')[0]?.toLowerCase());

    if (parsed.success) {
      return parsed.data;
    }
  }

  return undefined;
}

/** The language a signed-out visitor chose in this browser, or `undefined` when none or unreadable. */
function readVisitor(storage: Storage | undefined): Locale | undefined {
  try {
    const raw = storage?.getItem(VISITOR_STORAGE_KEY);

    return raw === null || raw === undefined ? undefined : LocaleSchema.safeParse(JSON.parse(raw)).data;
  } catch {
    // Unreadable or corrupt choices behave like none.
    return undefined;
  }
}

function readCached(storage: Storage | undefined): DisplayChoices {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    const parsed = CachedChoices.safeParse(raw === null || raw === undefined ? {} : JSON.parse(raw));

    if (!parsed.success) {
      return {};
    }

    return {
      ui: LocaleSchema.safeParse(parsed.data.ui).data,
      content: LocaleSchema.safeParse(parsed.data.content).data,
      distanceUnit: DistanceUnitSchema.safeParse(parsed.data.distanceUnit).data,
      bodyFont: BodyFontSchema.safeParse(parsed.data.bodyFont).data,
      monoFont: MonoFontSchema.safeParse(parsed.data.monoFont).data,
    };
  } catch {
    // Unreadable or corrupt choices behave like none.
    return {};
  }
}

/**
 * The viewer's UI locale, content locale, distance unit and fonts. A signed-in user's account choices
 * win; anything not chosen, and everything for signed-out visitors, is the default: the source
 * locale (`en`), feet as written and the thematic fonts. The two locales are independent: English rules text with a
 * German UI is valid.
 *
 * Identity owns the account: it calls `adopt` with the signed-in user's choices and `reset` when
 * nobody is signed in. The last adopted choices are cached in storage, so a returning user's
 * locale applies before bootstrap instead of after `/api/me` answers.
 */
@Injectable({ providedIn: 'root' })
export class LocalePreferences {
  readonly #i18n = inject(TranslocoService);
  readonly #document = inject(DOCUMENT);
  readonly #storage = inject(PREFERENCE_STORAGE);
  readonly #fonts = inject(FontStylesheets);
  readonly #cached = readCached(this.#storage);
  /** The visitor's own choice; it applies wherever the account chose nothing. */
  #visitor = readVisitor(this.#storage);
  /** What the browser asks for, which shows until the visitor chooses (ADR-0013); it is never stored. */
  readonly #browser = readBrowserLocale(this.#document);
  /** The visitor's switch under way; the next one waits for it, so a slower switch finishing late cannot undo a newer one. */
  #visitorSwitch: Promise<void> = Promise.resolve();
  readonly #ui = signal(this.#cached.ui ?? this.#unchosen());
  readonly #content = signal(this.#cached.content ?? this.#cached.ui ?? this.#unchosen());
  readonly #distanceUnit = signal(this.#cached.distanceUnit ?? DistanceUnit.Feet);
  readonly #bodyFont = signal(this.#cached.bodyFont ?? BodyFont.Thematic);
  readonly #monoFont = signal(this.#cached.monoFont ?? MonoFont.Standard);

  public readonly ui = this.#ui.asReadonly();
  public readonly content = this.#content.asReadonly();
  public readonly distanceUnit = this.#distanceUnit.asReadonly();
  public readonly bodyFont = this.#bodyFont.asReadonly();
  public readonly monoFont = this.#monoFont.asReadonly();

  /** The UI locale shown when the account chose none: the visitor's choice, else the browser's, else the source. */
  #unchosen(): Locale {
    return this.#visitor ?? this.#browser ?? SOURCE_LOCALE;
  }

  /** Loads the UI locale's root messages and activates it. Runs once before bootstrap. */
  public async apply(): Promise<void> {
    await this.#activate(this.#ui());
    this.#showFonts();
  }

  /**
   * Shows the signed-in user's choices, defaults for the rest. A new UI locale downloads only its
   * text, then re-renders.
   */
  public async adopt(choices: DisplayChoices): Promise<void> {
    // Activating the current locale again is cheap: its messages are already loaded.
    const ui = choices.ui ?? this.#unchosen();
    await this.#activate(ui);
    this.#ui.set(ui);
    // An unchosen content locale follows the UI locale (ADR-0084).
    this.#content.set(choices.content ?? ui);
    this.#distanceUnit.set(choices.distanceUnit ?? DistanceUnit.Feet);
    this.#bodyFont.set(choices.bodyFont ?? BodyFont.Thematic);
    this.#monoFont.set(choices.monoFont ?? MonoFont.Standard);
    this.#showFonts();
    this.#cache(choices);
  }

  /**
   * A signed-out visitor picks their UI language. It is kept in this browser only, and the content locale follows it.
   * A signed-in account's own choice wins over it, and choosing a language on the account forgets it.
   */
  public async chooseAsVisitor(locale: Locale): Promise<void> {
    const before = this.#visitorSwitch;

    const switching = (async (): Promise<void> => {
      try {
        await before;
      } catch {
        // An earlier switch failed; it reported to its own caller.
      }

      await this.#showVisitor(locale);
    })();

    this.#visitorSwitch = switching;

    return switching;
  }

  async #showVisitor(locale: Locale): Promise<void> {
    await this.#activate(locale);
    this.#ui.set(locale);
    this.#content.set(locale);
    this.#visitor = locale;

    try {
      this.#storage?.setItem(VISITOR_STORAGE_KEY, JSON.stringify(locale));
    } catch {
      // Quota or blocked storage: the choice still applies for this visit.
    }
  }

  /** The account chose a language of its own, which replaces whatever this browser's visitor chose. */
  public forgetVisitor(): void {
    this.#visitor = undefined;

    try {
      this.#storage?.removeItem(VISITOR_STORAGE_KEY);
    } catch {
      // Blocked storage has nothing remembered.
    }
  }

  /** Nobody is signed in: back to the visitor's choice or the defaults, and forget the cached account choices. */
  public async reset(): Promise<void> {
    try {
      await this.adopt({});
    } finally {
      // Even if the default locale fails to load, the signed-out user's choices must not outlive them.
      this.#forgetCache();
    }
  }

  async #activate(locale: Locale): Promise<void> {
    // Load first so the switch never renders raw keys.
    await firstValueFrom(this.#i18n.load(locale));
    this.#i18n.setActiveLang(locale);
    const root = this.#document.documentElement;
    root.lang = locale;
    root.dir = textDirection(locale);
  }

  /** Sets the face attributes the CSS reads and starts loading any face not yet loaded. */
  #showFonts(): void {
    const root = this.#document.documentElement;
    root.dataset['fontBody'] = this.#bodyFont();
    root.dataset['fontMono'] = this.#monoFont();
    this.#fonts.load(this.#bodyFont(), this.#monoFont());
  }

  #forgetCache(): void {
    try {
      this.#storage?.removeItem(STORAGE_KEY);
    } catch {
      // Blocked storage has nothing cached.
    }
  }

  #cache(choices: DisplayChoices): void {
    try {
      this.#storage?.setItem(STORAGE_KEY, JSON.stringify(choices));
    } catch {
      // Quota or blocked storage: the choices still apply for this visit.
    }
  }
}
