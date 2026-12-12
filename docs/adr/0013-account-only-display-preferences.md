# 0013. Display preferences belong to accounts; signed out is defaults

- Status: Accepted
- Date: 2026-10-09
- Amended by: [0052](0052-character-scoped-display-preferences.md) (preferences scoped to a character),
  [0084](0084-first-ui-languages-and-translation-workflow.md) (an unchosen content locale follows the UI locale),
  and below (a signed-out visitor chooses their UI language)

## Context

ADR-0009 resolved the UI locale from the account preference, then the browser's `Accept-Language`, then `en`, and
story #95 first planned to let signed-out visitors choose locales and units in browser storage, merged into the
account on sign-in. That gives two places a choice can live, a merge rule between them, and a page whose language
depends on the device as much as on the person.

## Decision

- **Only signed-in users have display preferences.** UI locale, content locale and distance unit are stored per
  account (`user_preferences`, one audited row per user, a field `NULL` until chosen) and changed at
  `/account/settings`, which needs sign-in.
- **Everyone else gets the defaults:** the source locale (`en`) for UI and content, and feet as written.
  `Accept-Language` is not consulted, and an unchosen account field shows the same default. This supersedes the
  locale resolution in ADR-0009.
- **The browser only caches the account.** The last signed-in user's choices are kept in `localStorage` so their
  locale applies before bootstrap instead of after `/api/me` answers. The cache is cleared whenever nobody is
  signed in, and nothing a signed-out visitor does writes it.
- **A choice is changed, not removed.** `PATCH /api/me/preferences` sets the fields it gives; there is no way back
  to "not chosen", because the settings page always shows a value.

## Consequences

- One source of truth per person; nothing to merge on sign-in.
- A visitor whose browser prefers another language sees English until they sign in and choose. Revisit when
  translations ship: a signed-out language switch would then need its own decision.
- `LocalePreferences` (shared/web) holds no policy of its own: identity's `AccountPreferences` adopts the
  account's choices or resets to the defaults.

## Amendment: a signed-out language switch

German and French ship (ADR-0084), so a visitor can now choose the UI language. This amends the decisions above for
the UI locale only; content locale, distance unit and fonts stay account-only.

- **Where it lives:** browser storage only (`pioneer.locale.visitor`), written by the visitor through the language
  menu in the account dropdown. The server never sees it and nothing is merged into an account.
- **Content locale follows it:** a visitor has no content locale of their own, so it follows the chosen UI locale.
- **Relation to the account:** a signed-in account's own UI locale wins. An account with none chosen keeps showing the
  visitor's choice. Choosing a language while signed in, in the menu or at `/account/settings`, saves it to the
  account (both write `uiLocale`) and forgets the visitor's. Signing out returns to the visitor's choice, or the seed.
- **`Accept-Language` seeds the first view, not the choice.** Until the visitor chooses, the browser's preferred
  languages pick the first one Pioneer ships (primary subtag; regional tags are not locales, ADR-0084), else `en`.
  The seed is read from `navigator.languages` in the browser, never sent to the server and never stored, so nothing
  but the visitor writes `pioneer.locale.visitor`. It also fills an account field left unchosen.
