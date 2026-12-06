# Spec audit

Measures every spec against the unit-test rules: tests name a behaviour and fail on a real regression, assert outputs
not internals, use real code and injected fakes over mocks, keep no snapshots beyond small inline ones, use literal
expected values, share setup through builders and tables, stay deterministic, and stay light (spec lines under about
2x the unit's, under about 2 s). Tracked in [#2837](https://github.com/DavidDudson/pioneer/issues/2837).

## Run it

```sh
bun run audit:specs [timings-directory]
```

The static measures come from the spec text (`tools/spec-audit.ts`). A _no assertion_ test is one whose body calls no
`expect*` or `assert*`: a candidate to read, not proof, since a helper may assert under another name.

Durations come from JUnit reports. CI sets `SPEC_TIMINGS_DIR=spec-timings` on its test jobs, which makes each
project's `test` target (bun and Angular alike) also write `spec-timings/<project>.xml`
(`tools/nx/targets/spec-timings.ts`), and uploads the directory as the `spec-timings-<job>` artifact. Download the
artifacts of a run and pass the directory:

```sh
gh run download <run-id> --pattern 'spec-timings-*' --dir spec-timings
bun run audit:specs spec-timings
```

A task restored from the Nx cache did not run and writes no report, so measure on a run whose test tasks missed the
cache. Specs under `tools/` run outside Nx (`bun run test:tools`) and have no report.

## Baseline

Before any fix, on the commit this audit started from. Runtime is added once a CI run's artifacts are read.

## Totals

| Specs | Tests | Spec lines | Doubles | Call asserts | Repeated setup lines | Snapshots | Wall clock or random | Tests with no assertion |
| ----- | ----- | ---------- | ------- | ------------ | -------------------- | --------- | -------------------- | ----------------------- |
| 1504  | 10257 | 184681     | 146     | 159          | 4297                 | 0         | 15                   | 35                      |

The 35 _no assertion_ tests were measured before `test.each` bodies were read correctly (the tool took the destructured
parameter for the body), so most are false positives; the real figure is 0 after the fix to the tool.

## After

After the fixes in this item (identity account specs, nine frontier specs, six character sheet specs, the legal page,
foundry strikes, scoped query, and every `*-routes.test.ts` moved onto `routeClient` from
`@pioneer/shared/server/testing`):

| Specs | Tests | Spec lines | Doubles | Call asserts | Repeated setup lines | Snapshots | Wall clock or random | Tests with no assertion |
| ----- | ----- | ---------- | ------- | ------------ | -------------------- | --------- | -------------------- | ----------------------- |
| 1505  | 10242 | 184271     | 101     | 66           | 4143                 | 0         | 12                   | 0                       |

| Measure                            | Before | After  | Change |
| ---------------------------------- | ------ | ------ | ------ |
| Tests (a `test.each` counts once)  | 10257  | 10242  | -15    |
| Spec lines                         | 184681 | 184271 | -410   |
| Doubles (mocks and spies)          | 146    | 101    | -45    |
| Call asserts (`toHaveBeenCalled*`) | 159    | 66     | -93    |
| Repeated setup lines               | 4297   | 4143   | -154   |
| Wall clock or random               | 15     | 12     | -3     |

Test counts fall slightly because route status tables became `test.each` rows, which the tool counts once; the cases
run went up (the route files the agents counted went from 280 to 376 tests, agent-reported). Per-project wall time
comes from
the first CI run's `spec-timings-*` artifacts, read with the steps above, and is not in this table yet.

### How coverage was checked

- Test names and counts compared per file before and after: no test dropped, only merged into a table or renamed to
  name its behaviour.
- Every touched spec run, plus oxlint and the project `typecheck`.
- Mutation spot-check on the identity account preferences spec: breaking the unit made the rewritten spec fail.
- Not done: coverage diff, and mutation checks on the frontier, character and routes rewrites.

### Spec lines per line of the unit

| Spec                                                                       | Value | Tests | Lines |
| -------------------------------------------------------------------------- | ----- | ----- | ----- |
| `libs/character/infrastructure/src/play-routes.test.ts`                    | 13.6  | 8     | 190   |
| `libs/character/infrastructure/src/character-routes.test.ts`               | 11    | 12    | 342   |
| `libs/character/infrastructure/src/character-pack-routes.test.ts`          | 9.9   | 6     | 198   |
| `libs/identity/infrastructure/src/table-view-routes.test.ts`               | 9.8   | 8     | 177   |
| `libs/campaign/infrastructure/src/campaign-item-approval-routes.test.ts`   | 8.8   | 3     | 219   |
| `libs/rules/ui/src/lib/rich-text/rich-text.component.spec.ts`              | 8.7   | 11    | 235   |
| `libs/campaign/infrastructure/src/campaign-variant-routes.test.ts`         | 8.4   | 4     | 210   |
| `libs/character/infrastructure/src/character-variant-routes.test.ts`       | 8.2   | 4     | 205   |
| `libs/campaign/infrastructure/src/campaign-key-item-routes.test.ts`        | 8     | 6     | 265   |
| `libs/character/domain/src/spellcasting-build.test.ts`                     | 7.6   | 7     | 114   |
| `libs/campaign/infrastructure/src/campaign-rule-limit-routes.test.ts`      | 6.9   | 3     | 172   |
| `libs/character/application/src/effective-packs.test.ts`                   | 6.9   | 2     | 83    |
| `libs/campaign/infrastructure/src/campaign-party-stash-routes.test.ts`     | 6.4   | 3     | 148   |
| `libs/character/infrastructure/src/character-item-approval-routes.test.ts` | 6.4   | 5     | 161   |
| `apps/api/src/content.db.test.ts`                                          | 6.3   | 13    | 326   |
| `libs/character/infrastructure/src/feat-display-routes.test.ts`            | 6.1   | 3     | 104   |
| `libs/rules/engine/src/roll-situation.test.ts`                             | 6.1   | 18    | 238   |
| `libs/campaign/infrastructure/src/campaign-item-transfer-routes.test.ts`   | 6     | 10    | 193   |
| `libs/character/feature/src/lib/data/roll-history-store.spec.ts`           | 6     | 9     | 126   |
| `libs/character/infrastructure/src/sheet-mode-routes.test.ts`              | 5.8   | 3     | 99    |

### Mocks and spies

| Spec                                                                                           | Value | Tests | Lines |
| ---------------------------------------------------------------------------------------------- | ----- | ----- | ----- |
| `libs/character/feature/src/lib/sheet/character-sheet-page/character-sheet-side-panel.spec.ts` | 7     | 8     | 210   |
| `libs/character/feature/src/lib/sheet/sheet-entry-previews.spec.ts`                            | 6     | 12    | 256   |
| `libs/frontier/src/lib/testing/theme-contrast-sweep.spec.ts`                                   | 6     | 13    | 162   |
| `libs/frontier/src/lib/data/virtual-list/virtual-list.component.spec.ts`                       | 5     | 9     | 204   |
| `libs/character/feature/src/lib/sheet/character-sheet-page/character-sheet-export.spec.ts`     | 4     | 2     | 88    |
| `libs/frontier/src/lib/controls/filter-bar/filter-bar-phone.component.spec.ts`                 | 4     | 5     | 94    |
| `libs/frontier/src/lib/data/table/table-cards/table-cards.spec.ts`                             | 4     | 15    | 258   |
| `libs/identity/data-access/src/account-preferences.spec.ts`                                    | 4     | 14    | 338   |
| `libs/identity/feature/src/lib/account/account-page.component.spec.ts`                         | 4     | 5     | 159   |
| `apps/web/src/app/app.component.spec.ts`                                                       | 3     | 9     | 257   |
| `libs/character/feature/src/lib/sheet/character-sheet-page/character-sheet-breakdown.spec.ts`  | 3     | 3     | 84    |
| `libs/character/feature/src/lib/sheet/character-sheet-page/character-sheet-overrides.spec.ts`  | 3     | 6     | 198   |
| `libs/character/feature/src/lib/sheet/sheet-overrides/sheet-overrides.spec.ts`                 | 3     | 6     | 209   |
| `libs/frontier/src/lib/actions/async-button/async-button.component.spec.ts`                    | 3     | 6     | 185   |
| `libs/frontier/src/lib/controls/virtual-rows/virtual-rows.directive.spec.ts`                   | 3     | 5     | 144   |
| `libs/frontier/src/lib/forms/async-form/async-form.component.spec.ts`                          | 3     | 4     | 108   |
| `libs/frontier/src/lib/layout/drawer/drawer.component.spec.ts`                                 | 3     | 24    | 319   |
| `libs/play/ui/src/lib/roll-stage/roll-log-launcher.spec.ts`                                    | 3     | 2     | 29    |
| `libs/play/ui/src/lib/roll-stage/roll-stage.component.spec.ts`                                 | 3     | 12    | 226   |
| `libs/rules/ui/src/lib/spell-row/spell-row.component.spec.ts`                                  | 3     | 5     | 133   |

### `toHaveBeenCalled*` asserts

| Spec                                                                                           | Value | Tests | Lines |
| ---------------------------------------------------------------------------------------------- | ----- | ----- | ----- |
| `libs/identity/data-access/src/account-preferences.spec.ts`                                    | 22    | 14    | 338   |
| `libs/character/feature/src/lib/data/content-registry-query.spec.ts`                           | 9     | 5     | 87    |
| `libs/frontier/src/lib/motion/route-transitions.spec.ts`                                       | 8     | 9     | 202   |
| `libs/identity/feature/src/lib/account/account-page.component.spec.ts`                         | 7     | 5     | 159   |
| `libs/frontier/src/lib/inline-edit/inline-edit.spec.ts`                                        | 6     | 14    | 226   |
| `libs/shared/web/src/scoped-query.spec.ts`                                                     | 6     | 10    | 246   |
| `libs/character/feature/src/lib/sheet/character-sheet-page/character-sheet-side-panel.spec.ts` | 5     | 8     | 210   |
| `libs/frontier/src/lib/inline-edit/inline-editor.directive.spec.ts`                            | 5     | 5     | 129   |
| `libs/identity/feature/src/lib/report-bug/report-bug-page.component.spec.ts`                   | 5     | 9     | 208   |
| `libs/rules/ui/src/lib/entry-preview/content-preview.component.spec.ts`                        | 5     | 11    | 293   |
| `libs/frontier/src/lib/actions/async-button/async-button.component.spec.ts`                    | 4     | 6     | 185   |
| `libs/frontier/src/lib/inline-edit/inline-field/inline-field.component.spec.ts`                | 4     | 17    | 309   |
| `libs/identity/data-access/src/account-table-views.spec.ts`                                    | 4     | 7     | 134   |
| `libs/play/ui/src/lib/roll-stage/roll-stage.component.spec.ts`                                 | 4     | 12    | 226   |
| `libs/character/feature/src/lib/sheet/character-sheet-page/character-sheet-export.spec.ts`     | 3     | 2     | 88    |
| `libs/frontier/src/lib/forms/async-form/async-form.component.spec.ts`                          | 3     | 4     | 108   |
| `libs/frontier/src/lib/testing/theme-contrast-sweep.spec.ts`                                   | 3     | 13    | 162   |
| `libs/identity/data-access/src/session-store.spec.ts`                                          | 3     | 14    | 200   |
| `libs/rules/ui/src/lib/rich-text/rich-value-roll.spec.ts`                                      | 3     | 5     | 108   |
| `libs/shared/web/src/api-client.spec.ts`                                                       | 3     | 6     | 121   |

### Repeated setup lines

| Spec                                                                                                    | Value | Tests | Lines |
| ------------------------------------------------------------------------------------------------------- | ----- | ----- | ----- |
| `libs/legal/feature/src/lib/legal-page/legal-page.component.spec.ts`                                    | 62    | 5     | 295   |
| `libs/interop/foundry/src/translate-strikes.test.ts`                                                    | 43    | 15    | 311   |
| `libs/character/feature/src/lib/sheet/shop/shop.component.spec.ts`                                      | 42    | 14    | 281   |
| `libs/frontier/src/lib/inline-edit/inline-field/inline-field.component.spec.ts`                         | 41    | 17    | 309   |
| `libs/frontier/src/lib/controls/combobox/combobox.component.spec.ts`                                    | 39    | 25    | 305   |
| `libs/play/feature/src/lib/rules/rules-playground-page/rules-playground-page.component.spec.ts`         | 39    | 16    | 226   |
| `libs/play/feature/src/lib/dice/dice-playground-page/dice-playground-target.spec.ts`                    | 36    | 10    | 153   |
| `libs/rules/data-access/src/content-loader.spec.ts`                                                     | 36    | 19    | 362   |
| `libs/play/feature/src/lib/dice/dice-playground-page/dice-playground-page.component.spec.ts`            | 35    | 10    | 138   |
| `libs/play/ui/src/lib/roll-stage/roll-stage.component.spec.ts`                                          | 35    | 12    | 226   |
| `libs/shared/web/src/locale-preferences.spec.ts`                                                        | 35    | 13    | 201   |
| `libs/campaign/feature/src/lib/home/campaign-party/campaign-party.component.spec.ts`                    | 34    | 10    | 310   |
| `libs/frontier/src/lib/data/table/table-grid.spec.ts`                                                   | 34    | 23    | 207   |
| `libs/frontier/src/lib/layout/drawer/drawer.component.spec.ts`                                          | 34    | 24    | 319   |
| `libs/identity/data-access/src/account-preferences.spec.ts`                                             | 33    | 14    | 338   |
| `libs/character/infrastructure/src/character-play.db.test.ts`                                           | 31    | 9     | 263   |
| `libs/frontier/src/lib/data/view-options/view-options.component.spec.ts`                                | 31    | 18    | 298   |
| `apps/web/src/app/app.component.spec.ts`                                                                | 30    | 9     | 257   |
| `libs/character/flows/src/lib/import/pathbuilder-import-page/pathbuilder-import-page.component.spec.ts` | 30    | 10    | 306   |
| `apps/api/src/campaign-item-transfer-accept.db.test.ts`                                                 | 29    | 8     | 301   |

### Snapshots

| Spec | Value | Tests | Lines |
| ---- | ----- | ----- | ----- |

### Wall clock, sleeps and random

| Spec                                                                                              | Value | Tests | Lines |
| ------------------------------------------------------------------------------------------------- | ----- | ----- | ----- |
| `libs/character/feature/src/lib/sheet/character-sheet-page/character-sheet-side-panel.spec.ts`    | 3     | 8     | 210   |
| `libs/homebrew/infrastructure/src/archive-homebrew-pack.db.test.ts`                               | 2     | 10    | 175   |
| `apps/api/src/campaign-packs.db.test.ts`                                                          | 1     | 8     | 213   |
| `libs/campaign/infrastructure/src/drizzle-campaign-invite-repository.db.test.ts`                  | 1     | 10    | 211   |
| `libs/frontier/src/lib/layout/disclosure/disclosure.component.spec.ts`                            | 1     | 7     | 95    |
| `libs/frontier/src/lib/layout/hover-card/hover-card.component.spec.ts`                            | 1     | 15    | 311   |
| `libs/play/feature/src/lib/rules/rules-playground-page/rules-playground-statistic-source.spec.ts` | 1     | 3     | 95    |
| `libs/rules/data-access/src/content-bundle-cache.spec.ts`                                         | 1     | 11    | 279   |
| `libs/rules/ui/src/lib/entry-preview/content-preview.component.spec.ts`                           | 1     | 11    | 293   |
| `libs/rules/ui/src/lib/proficiency-badge/proficiency-badge.component.spec.ts`                     | 1     | 4     | 78    |
| `libs/rules/ui/src/lib/source-badge/source-badge.component.spec.ts`                               | 1     | 8     | 126   |
| `libs/shared/web/src/scoped-query.spec.ts`                                                        | 1     | 10    | 246   |

### Tests with no assertion

| Spec                                                                         | Value | Tests | Lines |
| ---------------------------------------------------------------------------- | ----- | ----- | ----- |
| `libs/rules/catalog/src/weapon-rune-effects.test.ts`                         | 6     | 9     | 123   |
| `libs/frontier/src/lib/controls/number-input/number-input.component.spec.ts` | 3     | 25    | 272   |
| `libs/interop/foundry/src/translate-own-selectors.test.ts`                   | 3     | 5     | 82    |
| `libs/shared/web/src/font-stylesheets.spec.ts`                               | 3     | 11    | 165   |
| `tools/colour-scales.test.ts`                                                | 3     | 5     | 137   |
| `libs/interop/foundry/src/translate-owned-picks.test.ts`                     | 2     | 14    | 187   |
| `tools/font-roles.test.ts`                                                   | 2     | 3     | 74    |
| `libs/frontier/src/lib/data/table/table-grid-menu.spec.ts`                   | 1     | 7     | 71    |
| `libs/frontier/src/lib/forms/async-form/async-form.component.spec.ts`        | 1     | 4     | 108   |
| `libs/interop/foundry/src/foundry-lang.test.ts`                              | 1     | 16    | 128   |
| `libs/interop/foundry/src/translate-action.test.ts`                          | 1     | 17    | 231   |
| `libs/interop/foundry/src/translate-lang-keys.test.ts`                       | 1     | 7     | 150   |
| `libs/interop/foundry/src/translate-rules.test.ts`                           | 1     | 13    | 212   |
| `libs/play/feature/src/lib/rules/rules-check.spec.ts`                        | 1     | 12    | 126   |
| `libs/play/ui/src/lib/roll-card/roll-card.component.spec.ts`                 | 1     | 13    | 195   |
| `libs/rules/catalog/src/conjured-shields.test.ts`                            | 1     | 10    | 131   |
| `libs/rules/catalog/src/property-rune-rules.test.ts`                         | 1     | 11    | 159   |
| `libs/rules/engine/src/critical-specialization.test.ts`                      | 1     | 17    | 292   |
| `libs/rules/ui/src/lib/origin-chain/origin-chain.component.spec.ts`          | 1     | 10    | 126   |
| `libs/shared/kernel/src/message.test.ts`                                     | 1     | 10    | 181   |

### Per project

| Project                         | Tests | Spec lines |
| ------------------------------- | ----- | ---------- |
| `libs/character/domain`         | 1609  | 26741      |
| `libs/character/feature`        | 926   | 20036      |
| `libs/frontier`                 | 1191  | 17215      |
| `libs/interop/foundry`          | 818   | 14340      |
| `libs/rules/ui`                 | 783   | 11781      |
| `libs/rules/engine`             | 591   | 10496      |
| `libs/character/application`    | 416   | 8784       |
| `libs/rules/sdk`                | 501   | 8702       |
| `apps/api`                      | 270   | 7521       |
| `libs/rules/catalog`            | 366   | 7419       |
| `.`                             | 416   | 5554       |
| `libs/character/infrastructure` | 164   | 4689       |
| `libs/campaign/feature`         | 123   | 3531       |
| `libs/campaign/infrastructure`  | 112   | 3428       |
| `libs/rules/grants`             | 169   | 3271       |
| `libs/campaign/application`     | 179   | 2777       |
| `libs/play/feature`             | 168   | 2684       |
| `libs/interop/pathbuilder`      | 127   | 2221       |
| `libs/content/feature`          | 154   | 2162       |
| `libs/rules/infrastructure`     | 68    | 1755       |
| `libs/identity/infrastructure`  | 91    | 1685       |
| `libs/rules/dice`               | 110   | 1415       |
| `libs/character/flows`          | 55    | 1371       |
| `libs/homebrew/infrastructure`  | 63    | 1337       |
| `libs/shared/web`               | 81    | 1221       |
| `libs/play/ui`                  | 68    | 1069       |
| `libs/rules/data-access`        | 43    | 1066       |
| `libs/homebrew/application`     | 65    | 1039       |
| `libs/identity/feature`         | 47    | 1027       |
| `libs/homebrew/feature`         | 28    | 910        |
| `libs/identity/data-access`     | 43    | 893        |
| `apps/web`                      | 28    | 828        |
| `libs/rules/predicate`          | 58    | 802        |
| `libs/shared/kernel`            | 64    | 735        |
| `libs/rules/formula`            | 32    | 549        |
| `libs/identity/application`     | 32    | 486        |
| `libs/interop/pioneer`          | 23    | 479        |
| `libs/legal/feature`            | 12    | 456        |
| `libs/shared/server`            | 22    | 446        |
| `libs/content/ui`               | 36    | 388        |
| `libs/campaign/domain`          | 21    | 269        |
| `libs/identity/domain`          | 18    | 231        |
| `apps/edge`                     | 11    | 188        |
| `libs/character/ui`             | 8     | 156        |
| `libs/shared/bench`             | 13    | 149        |
| `libs/identity/dev-sign-in`     | 4     | 129        |
| `libs/shared/utils`             | 19    | 126        |
| `libs/legal/ui`                 | 6     | 69         |
| `libs/homebrew/domain`          | 5     | 55         |
