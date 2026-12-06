import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { Button, Dropdown, Stack } from '@pioneer/frontier';
import { AccountPreferences } from '@pioneer/identity/data-access';
import { Locale } from '@pioneer/shared/kernel';
import { LocalePreferences } from '@pioneer/shared/web';

interface LanguageOption {
  readonly locale: Locale;
  /** The language's name in itself, so a visitor who cannot read the current one still finds theirs. */
  readonly name: string;
}

const OPTIONS: ReadonlyArray<LanguageOption> = Object.values(Locale).map((locale) => ({
  locale,
  name: new Intl.DisplayNames(locale, { type: 'language' }).of(locale) ?? locale,
}));

/**
 * The language dropdown. Anyone can switch the UI language here: a signed-in user saves it to their account (the same
 * preference `/account/settings` edits) and a visitor keeps it in this browser (ADR-0013). Each option is named in its
 * own language and marked with it, so assistive technology reads it in the right voice.
 */
@Component({
  selector: 'pio-language-menu',
  imports: [Button, Dropdown, Stack, TranslocoPipe],
  templateUrl: './language-menu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageMenu {
  readonly #locale = inject(LocalePreferences);
  readonly #account = inject(AccountPreferences);
  protected readonly options = OPTIONS;
  protected readonly current = computed(
    () => OPTIONS.find((option) => option.locale === this.#locale.ui())?.name ?? this.#locale.ui(),
  );

  protected isCurrent(locale: Locale): boolean {
    return locale === this.#locale.ui();
  }

  protected async choose(locale: Locale): Promise<void> {
    try {
      await this.#account.chooseLanguage(locale);
    } catch {
      // The account could not save it, or the language could not load: the language that was showing stays.
    }
  }
}
