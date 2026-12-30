window.BENCHMARK_DATA = {
  "lastUpdate": 1798599226288,
  "repoUrl": "https://github.com/DavidDudson/pioneer",
  "entries": {
    "Pioneer page budgets": [
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7d9d31c953c1d1296b27a7abc3cc6bd0bb0b73c1",
          "message": "fix(play): repair the checks the companion merge left red (#2419)\n\n* fix(play): add the companion species kind to the content examples\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(character): repair the checks the companion merge left red\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(character): clear the lint the companion stack left on main\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T01:19:00Z",
          "tree_id": "2c30fd4365ec9ce891d9312669d684ffca47b1f3",
          "url": "https://github.com/DavidDudson/pioneer/commit/7d9d31c953c1d1296b27a7abc3cc6bd0bb0b73c1"
        },
        "date": 1795829805761,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4258,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 1779,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6354,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7521d6648ee1857f44a6da936169c5918e38cdc4",
          "message": "feat(frontier): fr-card with header, content and footer parts (#2445)\n\n* feat(frontier): fr-card with header, content and footer parts\n\nCard has no padding of its own; header, content and footer pad from one\ntoken so dividers run edge to edge. Section is rebuilt on the card.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on review findings for fr-card\n\nKeep the section's content gap, treat an empty heading as a title not a\nloading state, share the padding lookup between card parts, and cover the\nloading header and standalone parts in the spec.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T11:21:22+10:00",
          "tree_id": "00edb9ab8dc15a27d44b3beaba281edc79e356bd",
          "url": "https://github.com/DavidDudson/pioneer/commit/7521d6648ee1857f44a6da936169c5918e38cdc4"
        },
        "date": 1795830100906,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4263,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6364,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8f5a676fc04df640243102524343e6eda2ab8514",
          "message": "feat(play): coin ledger (#2242)\n\n* feat(play): coin ledger\n\nEvery change to the purse is a ledger entry with a reason and a signed\nchange per coin; coins stay stored by denomination and always equal the sum\nof the entries. Character.apply and withInventory write the entry by diffing\nthe coins, so shop purchases, hand edits and transfers are all recorded. A\nnew character's coins, and an older one's on upgrade (schema 23), become the\nopening entry. The Wealth section shows the total in gp and the entries,\nnewest first.\n\nRefs #512\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(play): bound the coin ledger list, log rune etching as a purchase\n\nReview fixes for the coin ledger: rune etching pays through\nwithInventory with a purchase reason instead of a hand edit, the Wealth\nlist shows the newest 20 entries with a show-all button and keys rows by\nledger position, the gold total keeps two decimals, the barrel exports\nonly what other libraries use, and ADR-0080 records why the ledger is\nstored beside coins. Adds tests for the purchase reason, the payment\npath and an upgrade with no coins.\n\nRefs #512\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(play): keep the coin ledger's helpers module-private\n\nknip flagged CoinChangeAmount and isNoChange as unused exports after the\nbarrel was trimmed.\n\nRefs #512\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(play): Earn Income (#2268)\n\n* feat(play): Earn Income\n\nThe Downtime tab can work a task for pay. The player picks a trained\nskill, the task level and the days, rolls the skill against the task's\nDC and collects: an earnIncome patch pays the Player Core income table's\namount for each day into the purse, as one income entry in the coin\nledger. A critical success pays the next level up, a failure the failed\ncolumn and a critical failure nothing. Untrained characters cannot earn\nincome, as the table has no column for them.\n\nRefs #513\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(play): review fixes for Earn Income\n\nMake the degree labels and payout follow the language, keep a degree rolled\nwhile Collect is in flight, drop a stale degree when the skill changes, share\nthe payout between the panel and the engine, and move the coin names into\ntheir own module. Test the patch bounds and every row of the income table.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T11:37:10+10:00",
          "tree_id": "1686664e7fdec1bb55920de25ea14fe3b574b65c",
          "url": "https://github.com/DavidDudson/pioneer/commit/8f5a676fc04df640243102524343e6eda2ab8514"
        },
        "date": 1795831064584,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4269,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1236,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6374,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 225,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a0ac052139b2626fd872631f7916812dd3c0d0db",
          "message": "perf(sheet): hold the sections' content until the engine's has loaded (#2426)\n\n* perf(sheet): hold the sections' content until the engine's has loaded\n\nThe sheet's header waits on the registry the engine reads (about 20 of\nthe 53 kinds), but every section asks for the kinds it needs from the\nfirst frame. Fetched together they share the browser's connections and\nthe store's reads, so the header waited on 7 MB of content it never\nreads.\n\nA SheetContentGate, provided by the sheet page, holds a registry of\npriority Section back until the engine's query has settled; the two\nengine registries opt out. Off the sheet there is no gate.\n\nProduction build, level 20 Wizard, medians of 5 runs over 3 alternating\nrounds: cold sheet:ready 900-1400 ms -> about 770, warm 440-680 -> about\n320, cold sheet:header 500-750 -> about 310.\n\nRefs #1884\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(sheet): act on mob-review findings for the content gate\n\n- Provide the gate on the sheet page only. The level 1 builder shares\n  the sheet's providers and never released it, so its registries would\n  not have loaded.\n- Release it once the character is open too: before that the engine's\n  query is the one without items, which can settle first.\n- Load the focus pool's spell registry as Engine, as the header reads\n  it.\n- Rename open to mayLoad, update the doc on injectContentRegistry, and\n  cover a disabled registry and the gate's release in the spec.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(sheet): wait for the environment toggle before pressing it\n\nThe options come with the section's content, which now loads after the\nsheet's engine content, so the first button in the section can be the\nbreath control.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T11:37:22+10:00",
          "tree_id": "0af18169aaffad7a39feed93fd35fa12eff2756f",
          "url": "https://github.com/DavidDudson/pioneer/commit/a0ac052139b2626fd872631f7916812dd3c0d0db"
        },
        "date": 1795831124242,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4269,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6368,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8352e80fdf73939f7b05e000f0cc4b2d5c4ba9d2",
          "message": "refactor(rules-sdk): decouple content model from rule-element-* (#2278)\n\n* refactor(rules-sdk): decouple content model from rule-element-*\n\nContent entries, variant rules and creature abilities hold `rules` as\nslim references (`rule-reference.ts`), so the content model imports\nnothing from `rule-element*`. A typed overlay (`typed-content.ts`,\n`typed-content-entry.ts`) rebuilds the same schemas with `RuleElements`\nvia `.extend`, keeping issue paths, order and abort behaviour; the index\nexports it under the existing names, so consumers are unchanged.\n\nWeaponCategory, ArmorCategory, LanguageCount, SpellPreparation, RuleSlug\nand RuleElementKey move to neutral files; potency-element becomes\nrule-element-potency. variantLimitsInForce moves to content-registry so\nthe limits file no longer reaches the pack layer. A boundary spec holds\nthe import rule.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(rules-sdk): apply review fixes to the content model split\n\nTrim narrating comments, name the slim variant rule schema\nVariantRuleDefinitionModel, make the boundary test catch side-effect and\ndynamic imports, point the docs at typed-content.ts, and add specs for\nunconditionalGrants and a variant rule's rules inside a pack.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T11:37:50+10:00",
          "tree_id": "bac3b768a2f11bb934051e134de73cd27b8c1030",
          "url": "https://github.com/DavidDudson/pioneer/commit/8352e80fdf73939f7b05e000f0cc4b2d5c4ba9d2"
        },
        "date": 1795831155443,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4272,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6377,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2cbc2ee8b1f0a22b29fd7e67fad21be7b70350c4",
          "message": "fix(play): add the companion species kind to the content examples (#2444)\n\nmain fails web typecheck (TS2741): ContentKind.CompanionSpecies has no\nentry in EXAMPLE_CONTENT_ENTRIES or CONTENT_KIND_KEYS. Same three hunks\nas the open fix PR (libs/play/feature content-entry-examples,\nrules-core-examples and the en key), so the two merge cleanly in either\norder.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T11:38:26+10:00",
          "tree_id": "bac3b768a2f11bb934051e134de73cd27b8c1030",
          "url": "https://github.com/DavidDudson/pioneer/commit/2cbc2ee8b1f0a22b29fd7e67fad21be7b70350c4"
        },
        "date": 1795831289405,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4272,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6377,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd2bd8341fde8201782e5dd567b43aadd887c616",
          "message": "refactor(frontier): share search, translate and virtual-row helpers (#2420)\n\n* refactor(frontier): share the search debounce across the three controls\n\nExtract injectSearchQuery (debounce, stale-query drop, repeat guard) from\nfr-search-input, fr-combobox and fr-picker. SEARCH_DEBOUNCE moves out of\nthe search input into the shared helper.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): add injectTranslate for messages that load late\n\nReplace the translationLoadSuccess re-read in the spell picker, the option\npicker columns and the route crumbs with one injectTranslate signal.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): share virtual rows between the combobox and picker\n\nAdd the frVirtualRows and frVirtualRow directives: the pinned highlight and\npicked rows, scroll-into-view, reset on new rows, measuring and placement\nthat fr-combobox and fr-picker-grid each wired up by hand.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on mob-review findings\n\nDrop the Translate type from the barrel (no consumer outside frontier),\nremove the staleness comment repeated at three injectSearchQuery call\nsites, trim the injectTranslate doc, and cover the resetOn scroll reset\nin the virtual-rows spec.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): stop exporting TranslateParams\n\nNothing outside inject-translate.ts imports it, so knip failed the\nworkspace lint.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T11:39:04+10:00",
          "tree_id": "88b17f62bbadc13d5fbef4b90cce9a5604d3c99e",
          "url": "https://github.com/DavidDudson/pioneer/commit/fd2bd8341fde8201782e5dd567b43aadd887c616"
        },
        "date": 1795831443710,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4272,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1236,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6377,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "970dbd59838237612b9d194ab9327adddc196566",
          "message": "test(play): cover the activations of armour runes (#2446)\n\nArmour already gets the activations of its working property runes through\nthe shared per-line reader. Add an invisibility rune (daily) and a winged\nrune (hourly) as fixtures and test that armour lists them, spends them\nunder the armour and the activation, and is unusable until invested.\n\nRefs #1648\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T11:38:43+10:00",
          "tree_id": "27771628e6a0106a738e26abd9c50e5e644ba3c3",
          "url": "https://github.com/DavidDudson/pioneer/commit/970dbd59838237612b9d194ab9327adddc196566"
        },
        "date": 1795831448587,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4272,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1236,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6377,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "eb1f844a55df0c398c6af8583afbc453260be4e8",
          "message": "refactor(frontier): one control-size scale under pointer:fine (#2447)\n\n* refactor(frontier): one control-size scale under pointer:fine\n\nControl sizes were hand-paired in every component as\n`h-touch pointer-fine:h-control-*`. The `--fr-size-control-*` variables\nnow default to the 2.75rem touch size and shrink once, under\n`@media (pointer: fine)` in semantic.css, so components write a single\n`h-control-*` or `min-h-control-*` class.\n\nHeights use `min-h-*` where text can wrap (button, link, tab, disclosure);\nan icon-only button keeps a fixed height so `aspect-square` stays square.\nButton lg now has a fine-pointer size (3rem touch, 2.75rem fine).\n\nRefs #2279\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on mob-review findings\n\nFix the AGENTS.md and semantic.css wording that said every control size\nis 2.75rem on touch (lg is 3rem), shorten the new doc comments, add the\nxs size to the Button Sizes story and tighten the inline link spec.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T11:39:26+10:00",
          "tree_id": "7067ba1a3144406c75590bfb2416b964000cf38f",
          "url": "https://github.com/DavidDudson/pioneer/commit/eb1f844a55df0c398c6af8583afbc453260be4e8"
        },
        "date": 1795831502191,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4272,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6377,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0772723623824af81be4081de2d0a4596779571c",
          "message": "chore(web): add browserslist for last 2 major versions (#2450)\n\nAngular fell back to its built-in defaults. Pin an explicit modern\ntarget so build output and tooling share one source of truth.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:02:06+10:00",
          "tree_id": "3bab3c25bf053fba59b4189075056a1370b89fb2",
          "url": "https://github.com/DavidDudson/pioneer/commit/0772723623824af81be4081de2d0a4596779571c"
        },
        "date": 1795831684853,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4272,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6377,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d8774532133b791dd840079f39c8b3e6240f8fec",
          "message": "build(lint): replace anti-slop with @cloudflare/oxlint-config (#2374)\n\n* build(lint): extend @cloudflare/oxlint-config as a passing baseline\n\nMove .oxlintrc.json to oxlint.config.ts, bump oxlint to 1.95, switch the\ntype-aware backend to tsrs. React, jsx-a11y and @nkzw rules stay off\n(Angular). Rules the preset adds are off until each is evaluated.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(lint): adopt the preset's quality rules, drop duplicate anti-slop\n\nquality/* (nkzw's port of anti-slop) replaces nine vendored rules with no\nfindings; the vendored no-object-parameters, no-unknown-returns and\nno-unsafe-dictionary-type stay, as the quality ports report 108 findings\nand Pioneer's overrides target the vendored names. Enable no-only-tests and\npromise/prefer-catch (seven .then(a, b) calls rewritten). Keep Pioneer's\nstricter options and T[] arrays over the preset's looser ones, with the\nreasons recorded in oxlint.config.ts.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(lint): record which anti-slop rules the preset replaced\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* build(lint): turn on every preset rule, drop the last vendored duplicates\n\nquality/* now covers no-object-parameters, no-unknown-returns and\nno-unsafe-dictionary-type, keeping Pioneer's per-path overrides under the\nnew names. Only react-hooks/rules-of-hooks (misreads use* domain helpers)\nand @nkzw/no-instanceof (93 sites) stay off, with reasons recorded.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(lint): restore config comment casing, tidy rule sections\n\nThe commit hook's oxlint --fix capitalised wrapped comment lines in\noxlint.config.ts; restore them and exempt the file from\ncapitalized-comments. Merge the duplicate section banners and correct the\nrule counts in UPSTREAM.md.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(lint): justify the record guard's unknown values under quality/*\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* build(lint): drop the revived .oxlintrc.json, port main's page-budget exemption\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* style(lint): array types as Array<T>, preset fixes for new main code\n\nMechanical oxlint --fix for typescript/array-type plus bun fmt, a regenerated\nlockfile, the regexp, sonarjs and boundary rules ported from main into\noxlint.config.ts, and fixes for the companion code that landed on main.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* style(lint): array types in the companion code main just repaired\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* style(lint): array types in the new fr-card spec\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* style(lint): array types in the code that landed on main meanwhile\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:07:58+10:00",
          "tree_id": "2fe929028311148b8d85c0b06b2cf460acb43a2f",
          "url": "https://github.com/DavidDudson/pioneer/commit/d8774532133b791dd840079f39c8b3e6240f8fec"
        },
        "date": 1795832044210,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4272,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6376,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "212fe52e5118a95e218f77764d93cfa7f727cec3",
          "message": "feat(frontier): show action status on the border, not a spinner (#2448)\n\n* feat(frontier): show action status on the border, drop the spinner\n\nButtons and text inputs take a status: a conic-gradient arc turns round\nthe border while pending, then it flashes green on success or red on\nfailure. Pending text stays for screen readers. Revert on an inline edit\nis an icon button. Spinner and Icon spin are removed.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on review of the status border\n\nDrop border-radius (frontier is sharp), show the pending label on the\nlanguage picker, remove a duplicate computed and the stale spin docs,\nand cover the error and announce-only states.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:16:15+10:00",
          "tree_id": "6ef059be0efda0cff64f7f5c4f9189d64c2cbae0",
          "url": "https://github.com/DavidDudson/pioneer/commit/212fe52e5118a95e218f77764d93cfa7f727cec3"
        },
        "date": 1795832441020,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4273,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1236,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6378,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "77d52f3bc835a705df9e9b04f028752c17fc1291",
          "message": "feat(frontier): add fr-table-toolbar and use it on the list pages (#2425)\n\n* feat(frontier): add fr-table-toolbar and use it on the list pages\n\nA layout-only toolbar with search, filters, view and count slots. It owns\nits gaps and the gap to the table: one row from the md container size,\nstacked below it with Filters and Columns buttons that open their slot in\nplace. The count slot is a polite live region.\n\nfr-box gains shownFrom, hiddenFrom, revealed and grow so the toolbar can\nrespond to its own width without adding responsive CSS outside a\nprimitive. The content browser, the character list and the shop stop\ncomposing their own search and filter stacks.\n\nRefs #2351\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): query the toolbar width for box visibility\n\nfr-box put its shownFrom/hiddenFrom container variants on the inner\nelement, whose nearest container is the box itself, so a box in the\ntoolbar row tested its own width: a non-growing box has none, so the\nFilters and Columns buttons never hid and a grown one stayed narrower\nthan md, so the filters never showed on a wide toolbar. The variants\nnow sit on the host, which reads the row around it.\n\nAlso keep the count's gap to the row only while a count is projected,\ncover the Columns button and closing a slot in the spec, add a wide\nwidth check to the Default story, and trim duplicated doc comments.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* style(frontier): use Array<T> in the toolbar files\n\nThe lint config moved to @cloudflare/oxlint-config, whose array-type\nrule forbids T[] and readonly T[].\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:23:25+10:00",
          "tree_id": "f7996aad77cfe110ee03ae032ae5a484e93ee675",
          "url": "https://github.com/DavidDudson/pioneer/commit/77d52f3bc835a705df9e9b04f028752c17fc1291"
        },
        "date": 1795832875489,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4278,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1236,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6383,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ce0b8821f6611fffd4e361ea5288ee19613d32b3",
          "message": "fix(lint): clear the assertions-in-tests errors the new preset raised (#2451)\n\nThe cloudflare preset turned on sonarjs/assertions-in-tests. Three specs\nassert through expectPlain or assert(property(...)), which the rule does\nnot follow; turn it off for those files. The identity sign-out test had\nno assertion; it now checks the unknown token still has no session.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:55:19+10:00",
          "tree_id": "d0cffa554f15f4e769562a98b8478ef25f223e27",
          "url": "https://github.com/DavidDudson/pioneer/commit/ce0b8821f6611fffd4e361ea5288ee19613d32b3"
        },
        "date": 1795835532304,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4282,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6386,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7aa7a5c1b1fb00b48b9b6de9175288ff8aa0d81f",
          "message": "feat(play): retraining (#2423)\n\n* feat(play): retraining projects in the build\n\nA character keeps one retraining: the pick in a feat, skill increase,\nrepertoire or class choice slot and the pick it becomes. A week of days\nfor a feat, skill increase or spell, a month for a class choice. The last\nday's work swaps the pick through the same slot checks as selectSlot and\nlifts the one-repertoire-swap-a-level limit. Schema version 24.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(play): retraining section on the Downtime tab\n\nPick a held feat, skill increase, spell or class choice and what it\nbecomes, work the days, cancel. A shared injectTranslationChanges\nsignal replaces Earn Income's own copy.\n\nRefs #515\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(play): act on review of retraining\n\nRefuse slot edits on the slot being retrained, move a signature pick\nwith a retrained repertoire spell, show the pick's name in the project\nline, and test the last-day guard.\n\nRefs #515\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* style(play): use ReadonlyArray in retraining code\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:54:27+10:00",
          "tree_id": "811d99f01e19cadb54003910a91639a0aeaee301",
          "url": "https://github.com/DavidDudson/pioneer/commit/7aa7a5c1b1fb00b48b9b6de9175288ff8aa0d81f"
        },
        "date": 1795835540814,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4282,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6386,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bdd8e8292ea5ac6bd32ea28f1b074e40bf017c14",
          "message": "chore(frontier): delete unused components (#2422)\n\n* chore(frontier): remove fr-page-aside\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* chore(frontier): drop the vertical fr-divider\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* chore(frontier): remove fr-section-index and fr-section-link\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* chore(frontier): remove fr-form, fr-select-field and fr-date-field\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(frontier): drop fr-page-aside from the layout guide\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(frontier): fix stale references found in review\n\nDrop the divider orientation from the layout guide and replace section-index wording left after the removals.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(frontier): format the layout guide table\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:55:53+10:00",
          "tree_id": "d934204ad2cb4f7075a3d115575ec7c405f09880",
          "url": "https://github.com/DavidDudson/pioneer/commit/bdd8e8292ea5ac6bd32ea28f1b074e40bf017c14"
        },
        "date": 1795835777945,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4281,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6385,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6a0dcfd33540b074128013f152b086231e90f02c",
          "message": "fix(knip): enter the storybook vitest configs, drop an unused export (#2452)\n\ntest-storybook is inferred by an Nx plugin since #2438, so knip no longer\nsees the .storybook vitest configs through project.json and reports them\nunused. List them as entries. DEFAULT_CARD_PADDING is only used in its\nown file.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:58:41+10:00",
          "tree_id": "cc50b464248459645c666aa6d2e95ed8fb24ba0b",
          "url": "https://github.com/DavidDudson/pioneer/commit/6a0dcfd33540b074128013f152b086231e90f02c"
        },
        "date": 1795835851782,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4281,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6385,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 1559,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b9210aa40a1aacb1782f57ad2603feac1e4a082b",
          "message": "test(frontier): bind the card header story's heading when it is undefined (#2455)\n\nargsToTemplate drops an undefined arg, so the Loading story left the\nrequired heading input unbound and storybook raised NG0950 as an\nunhandled error, failing the frontier storybook run.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:58:54+10:00",
          "tree_id": "4576b0cd981751c982284201ca3718780a273b94",
          "url": "https://github.com/DavidDudson/pioneer/commit/b9210aa40a1aacb1782f57ad2603feac1e4a082b"
        },
        "date": 1795836050282,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4281,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6385,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "64d287c675384341be48729fea6bbfe986a2eb69",
          "message": "test(frontier): follow the status border in two stale specs (#2453)\n\nThe status border change dropped the success tick and made Revert an\nicon button, but two specs still looked for fr-icon and for the text\nRevert. Query the status region and the aria-label instead.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:59:07+10:00",
          "tree_id": "dff23196b8dc4e340d9ecabad046611a17cfc95f",
          "url": "https://github.com/DavidDudson/pioneer/commit/64d287c675384341be48729fea6bbfe986a2eb69"
        },
        "date": 1795836127430,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4281,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6385,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e08d57b84c30f42166d465305687bd1f24b9e850",
          "message": "feat(frontier): add FilterCodec for filter conditions (#2457)\n\n* feat(frontier): add FilterCodec and per-kind default operators\n\nReads and writes FilterCondition[] as link text for any fields: the default operator is left unwritten, several conditions per field are allowed, and the earlier traits:fire,!evil form still decodes.\n\nRefs #2334\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): keep FilterCodec to operators and numbers a field reads\n\nDecode drops conditions whose operator the field kind lacks, bounds must be plain numbers, empty values are left out of the link, and the codec takes its default from defaultOperator.\n\nRefs #2334\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:59:36+10:00",
          "tree_id": "f11a62055dcce12e6d8f64ef97f04b153ae2aee0",
          "url": "https://github.com/DavidDudson/pioneer/commit/e08d57b84c30f42166d465305687bd1f24b9e850"
        },
        "date": 1795836144993,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4281,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6385,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "51647f1d40498407203b33ef170ed9c4c096ad2d",
          "message": "refactor(frontier): inset tokens, drop baked and negative margins (#2458)\n\n* refactor(frontier): inset tokens, drop baked and negative margins\n\nAdd inset-control/panel/page tokens. Overlay panels get their gap from per-position CDK offsetY so it flips with them; combobox and picker gap is owned by the host. Drop negative margins from inline button and plain disclosure.\n\nRefs #2280\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on review findings\n\nShare OverlayAlign, name the gap unit, use flex columns for the in-flow picker and combobox so a wide panel cannot widen the host, and use inset-panel on the hover card.\n\nRefs #2280\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:59:57+10:00",
          "tree_id": "dd43cd647ad32cd3c71d9d114cf7a1e6f800cd9f",
          "url": "https://github.com/DavidDudson/pioneer/commit/51647f1d40498407203b33ef170ed9c4c096ad2d"
        },
        "date": 1795836181875,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4281,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6386,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4751ca37f4287374de79a849d7ab7f028789b65c",
          "message": "feat(frontier): fr-item with media, content and actions parts (#2459)\n\n* feat(frontier): add fr-item media, content and actions parts\n\nfr-list-item gains fr-item-media, fr-item-content and fr-item-actions,\nshares padding and divider with fr-description-item, and\nfr-skeleton gains kind=item.\n\nRefs #2290\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on review of fr-item parts\n\nShare the skeleton fill, build row classes with cx, add coverage\nexemptions for the item parts and tests for skeleton fill, item shape\nand description-item row defaults.\n\nRefs #2290\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T13:00:10+10:00",
          "tree_id": "0562982d1376b7e2805553c304abf48b5b03d7e6",
          "url": "https://github.com/DavidDudson/pioneer/commit/4751ca37f4287374de79a849d7ab7f028789b65c"
        },
        "date": 1795836294104,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4283,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6388,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cd94e8434d85609edffb3681f4c4e0c5ff82e5c5",
          "message": "feat(frontier): table headers take message keys (#2461)\n\n* feat(frontier): table headers take message keys\n\nThe table translates each column header, so a language switch re-renders it\nand consumers no longer re-read messages to build their columns. Four level\nheader keys collapse into rules.column.level.\n\nCloses #2319\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): tighten table header keys after review\n\nShare one header-key schema, translate chooser labels only for key\nheaders, render empty translations, share the rune header map, and\ncover the chooser and non-string header paths with specs.\n\nRefs #2319\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T13:00:55+10:00",
          "tree_id": "adf91109ca6b985bb4ad3a8a74a38d9553f2a214",
          "url": "https://github.com/DavidDudson/pioneer/commit/cd94e8434d85609edffb3681f4c4e0c5ff82e5c5"
        },
        "date": 1795836297466,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4282,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6386,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6dbe92645eac78555fd232dadfc3982df32ea025",
          "message": "fix(contrast): let size and status-angle tokens sit inside @media and keyframes (#2462)\n\nThe token cascade reader rejects any --fr-* token set outside a top-level\n:root rule. #2447 put control sizes in @media (pointer: fine) and #2448 a\nkeyframe on --fr-status-angle, so check:contrast threw. No contrast pair\nreads either family, so nested rules that set only those are skipped;\na nested rule that sets any other token still throws.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T13:07:34+10:00",
          "tree_id": "3dbe67c80d5aad40e736c3e6331486c6fd06a1e6",
          "url": "https://github.com/DavidDudson/pioneer/commit/6dbe92645eac78555fd232dadfc3982df32ea025"
        },
        "date": 1795836406386,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4282,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6386,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9a5426a4cee9998ef24ea301e40926225a9c97ea",
          "message": "fix(lint): use Array<T> in eslint.config.ts (#2463)\n\noxlint tools eslint.config.ts, a step of lint:workspace, flags the\nLinter.Config[] type under the preset's array-type rule.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T13:07:47+10:00",
          "tree_id": "6ec7828d6df22d171ed88271df2100ed21d62a16",
          "url": "https://github.com/DavidDudson/pioneer/commit/9a5426a4cee9998ef24ea301e40926225a9c97ea"
        },
        "date": 1795836494970,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4282,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6386,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "62eaaa93ce56b037c2db0f168379f3ab595ff501",
          "message": "test(character): expect the Earn Income region on the Downtime tab (#2454)\n\nThe coin ledger put Earn Income on the Downtime tab; the sheet page spec\nstill listed three regions there.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T12:56:11+10:00",
          "tree_id": "dc1e17f79f21cb399fc8309900f9e801166609f3",
          "url": "https://github.com/DavidDudson/pioneer/commit/62eaaa93ce56b037c2db0f168379f3ab595ff501"
        },
        "date": 1795836638529,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4281,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1236,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6379,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2d69bc1b6730eb9daec74654fab8133d3b2aeb4f",
          "message": "fix(web): keep TableViewStore out of the frontier data entry (#2470)\n\n* fix(web): keep TableViewStore out of the frontier data entry\n\napp.config imported the TableViewStore token from @pioneer/frontier/data,\nwhich holds TanStack Table, Charts and Virtual. That entry exists so only\nlazy routes pay for them; the import put all of it in the initial bundle\n(1.18 MB to 1.35 MB) and broke the 1.2 MB initial budget on main.\n\nExport the token from the main entry, which has no dependencies on those\nlibraries, and import it from there. The initial bundle is back to 1.18 MB.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(frontier): note where TableViewStore is exported from\n\nShorten the export comment and record in AGENTS.md that the token lives\nin the main entry, so a later tidy-up does not move it back into /data.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T14:03:29+10:00",
          "tree_id": "ca15c8903d62f51da0c775877425887b0345a839",
          "url": "https://github.com/DavidDudson/pioneer/commit/2d69bc1b6730eb9daec74654fab8133d3b2aeb4f"
        },
        "date": 1795838910232,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4291,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1236,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6401,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0b0c6ff60128d43f7b7ce081bde0515e3de63126",
          "message": "docs(adr): first UI languages and translation workflow (#2472)\n\n* docs(adr): first UI languages and translation workflow\n\nPick de and fr as the first UI locales, translators submitting pull\nrequests against per-scope catalog files, machine-drafted first\ncatalogs marked by a locale status, a shippability bar on the core\nscopes, primary-tag locales with per-key regional fallback, and an\nunchosen content locale following the UI locale. Amends ADR-0009 and\nADR-0013.\n\nRefs #2206\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(adr): act on review of the language workflow ADR\n\nCorrect the plural-category claim (German matches English; French adds\nmany), state that an unchosen content locale follows the UI locale\nwithout a way back, as ADR-0013 requires, say the locale registry and\nper-locale checks do not exist yet, and add cost and licence to the\nWeblate and Crowdin rejections.\n\nRefs #2206\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T14:23:03+10:00",
          "tree_id": "64e05c36209686f62990cf7249de016fae21458d",
          "url": "https://github.com/DavidDudson/pioneer/commit/0b0c6ff60128d43f7b7ce081bde0515e3de63126"
        },
        "date": 1795840052166,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4291,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6401,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6de68ed2f0aa130b8f6c46bf17c0a50b29ffe88d",
          "message": "fix(rules): keep ABP's rune overrides ahead of mythic runes (#2475)\n\n* fix(rules): keep ABP's rune overrides ahead of mythic runes\n\nVariant rules now come after the items' own rules, so Automatic Bonus\nProgression's potency and striking overrides apply last and a mythic\npotency rune cannot raise a grade past them. The four striking\noverrides carry exclusive level bands, so one holds at a time.\n\nRefs #2232\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(rules): pin variant rules after an item's rules in play\n\nRefs #2232\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T14:26:33+10:00",
          "tree_id": "99294a60fa57061a73be0301b41d79d6b6e91d94",
          "url": "https://github.com/DavidDudson/pioneer/commit/6de68ed2f0aa130b8f6c46bf17c0a50b29ffe88d"
        },
        "date": 1795840338272,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4293,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1236,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6403,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ac9b20f45105745a446296442f5d2ed2f034e15e",
          "message": "chore(frontier): read messages through injectTranslate() (#2456)\n\n* chore(frontier): read messages through injectTranslate()\n\nReplace 58 hand-built langChanges$ + translationLoadSuccess signals\nwith injectTranslate(). Behaviour is unchanged.\n\nRefs #2421\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* chore(frontier): drop injectTranslationChanges for injectTranslate()\n\nmain added a copy of the same signal for retraining and earn income.\nUse injectTranslate() there and delete the helper. Remove imports\nleft unused in browse-messages.\n\nRefs #2421\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* style(rules-ui): format facet-filter imports\n\nRefs #2421\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T14:29:08+10:00",
          "tree_id": "4f15ee1951da3c5c5f27bf507d2e79882b1025ff",
          "url": "https://github.com/DavidDudson/pioneer/commit/ac9b20f45105745a446296442f5d2ed2f034e15e"
        },
        "date": 1795840450032,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4290,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6399,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8079d7c2405c30bb18cd9ab85f172dd8f7539afc",
          "message": "feat(api): add searchable, paginated facet counts per property (#2491)\n\n* feat(api): add searchable, paginated facet counts per property\n\nGET /characters/facets?property=&filters=&search=&page= answers the values\none property takes among the caller's characters with how many have each,\nmost common first, 50 to a page. The counts apply every condition except the\nproperty's own, so choosing a value does not hide the others. A text\nproperty has no values to count and is a 422.\n\nfacetCounts in shared/server groups one column through the same applyFilters\nconditions; CharacterListState moves to its own file to keep the contract\nunder the file-size limit.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(api): tighten facet counts and cover owner scoping\n\nDrop the unused FacetRequest, name the paging and search-match values for\nwhat they are, share escapeLike with applyFilters, and build the property\nlookup maps once. A facet read for another owner counts nothing, and equal\ncounts list in value order; both are now tested.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T14:52:25+10:00",
          "tree_id": "3764649f0a5118e506d38626e70b5848dbff9123",
          "url": "https://github.com/DavidDudson/pioneer/commit/8079d7c2405c30bb18cd9ab85f172dd8f7539afc"
        },
        "date": 1795842455482,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4292,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1236,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6402,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "51db15d3645450e1a5c72ad641a5abb0876e4b3f",
          "message": "feat(lint): overlays and panels must declare an elevation level (#2487)\n\n`pioneer/elevation-levels` fails a frontier class string that sets\n`bg-surface-base`, `-raised` or `-overlay` by hand instead of taking it\nfrom `elevationVariants`. The canvas, sunken, inverse and skeleton\nsurfaces, `backdrop:` scrims (under any variant) and the controls,\nactions and gem folders (which paint their own fill) are exempt. An\nopacity suffix or `!` does not hide a surface.\n\nSurface base, disclosure and the filter editor take a level to pass.\nThe class-slot helpers move out of the plugin so it stays under the\nfile-length limit.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T14:54:43+10:00",
          "tree_id": "b47841f67898c388991902b37fce247ee014d28e",
          "url": "https://github.com/DavidDudson/pioneer/commit/51db15d3645450e1a5c72ad641a5abb0876e4b3f"
        },
        "date": 1795842742534,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4297,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1235,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6407,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8f1cadf86f981868170da7d9a52486f224084406",
          "message": "feat(frontier): fr-alert and empty-state parts (#2483)\n\n* feat(frontier): fr-alert and empty-state parts\n\nfr-message becomes fr-alert with icon, title, description and dismiss parts; its live region always renders so later content is announced. fr-empty-state is built from media, header, title and description parts and no longer sets a native title tooltip. All consumers move to the new names.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on review findings for fr-alert\n\nPlain alerts add no box of their own, block parts sit in divs, the dismiss button sits outside the live region, and an empty empty-state media part hides.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* style(frontier): format rebased consumers\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T14:52:40+10:00",
          "tree_id": "261e37238c23284e18dcaebfd4ab3422644be790",
          "url": "https://github.com/DavidDudson/pioneer/commit/8f1cadf86f981868170da7d9a52486f224084406"
        },
        "date": 1795842744781,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 465,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4296,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1236,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6406,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b237fc498393d80c55213a04201aa0abd6fbc326",
          "message": "feat(engine): read \"an animal companion\" prerequisites (#2493)\n\n* feat(engine): read \"an animal companion\" prerequisites\n\nThe matcher maps the phrase to self:companion:animal-companion, so feats that\nrequire one show met or unmet instead of unknown. Bakes the predicate into the\nthree player-core and advanced-players-guide feats that state it.\n\nCloses #2137\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(engine): put the animal companion predicate on Heal Companion\n\nThe pack edit landed on Implausible Purchase (Investigator) instead of Heal\nCompanion. Also trims the matcher doc comments to the why.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T14:55:44+10:00",
          "tree_id": "1320bac2764e786de96240daa9d3d3c8e003f3a5",
          "url": "https://github.com/DavidDudson/pioneer/commit/b237fc498393d80c55213a04201aa0abd6fbc326"
        },
        "date": 1795842790396,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 466,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4299,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1237,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6409,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "519a541153178fe8aceee27dafadc5e8a6d46b20",
          "message": "feat(i18n): catalog tooling, per-locale checks, pseudo-locale (#2489)\n\n* feat(i18n): catalog tooling, per-locale checks and pseudo-locale\n\n- i18n:extract keeps <locale>.json beside each en.json in step with en:\n  new keys untranslated (\"\"), removed keys dropped, idempotent.\n- check:messages reports per locale: stale keys, invalid ICU and\n  parameter mismatches fail; coverage over the fallback chain is\n  printed; a shipped locale below 100% in the shell, identity or\n  character scope fails (ADR-0084).\n- LOCALE_STATUS registry (source, machine-draft, reviewed).\n- Dev-only en-XA pseudo-locale (accented, ~40% longer, ICU kept),\n  switched on with ?pseudo-locale.\n- withoutUntranslated drops \"\" so Transloco falls back to en per key.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(i18n): act on mob-review findings\n\n- Loaders drop untranslated messages for every non-source locale, so\n  an extracted \"\" falls back to en instead of rendering blank.\n- Share one MessageTree type; rename messagesFor to loaderFor.\n- Name the file in a malformed catalog error; validate extract\n  locale arguments; fix header order and two stale doc comments.\n- Test selectordinal, offset, function params and quoted # in a\n  nested select, plus the untranslated filter through the loader.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T14:55:24+10:00",
          "tree_id": "d4087d20e67cf198af0a95da1c60d2cb3e1b4969",
          "url": "https://github.com/DavidDudson/pioneer/commit/519a541153178fe8aceee27dafadc5e8a6d46b20"
        },
        "date": 1795842840077,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 466,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4299,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1236,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6409,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7ae4a5f700b5aa76458294dffbfa65f33a0b1d27",
          "message": "feat(frontier): tabular numerals by default for data (#2496)\n\n* feat(frontier): tabular numerals by default for data\n\nTable, meter, description-list values and fr-text with a width floor\nset tabular, lining figures without being asked. A lint rule flags an\nfr-text in a feature that shows a figure (modifier, total, dc, ac,\ncount and the like) without numeric.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on review of the tabular numerals\n\nOne figureClasses constant replaces five copies of the class pair.\nThe numeric-figures rule reads past a pipe, hoists its regexes, and no\nlonger lets numeric=\"false\" count as aligned. More fixtures and a\nlining-nums assertion for the number input.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T15:14:16+10:00",
          "tree_id": "b56f151cfb697f61eaa00684614f91deb63a7856",
          "url": "https://github.com/DavidDudson/pioneer/commit/7ae4a5f700b5aa76458294dffbfa65f33a0b1d27"
        },
        "date": 1795843241461,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 467,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4400,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1237,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6509,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3a82d50912851e3f10ab699c0ec103f34ec7de1b",
          "message": "refactor(frontier): box, surface and section own their padding once (#2477)\n\n* refactor(frontier): box, surface and section own their padding once\n\nBox takes paddingBlock and paddingInline (a token or the gutter), one\nclass per axis, so a gutter no longer collides with padding. Surface\ndefaults to the inset-panel token and drops its unused variants; card\nloses its variant input with them. Section pads like a bare surface.\n\nRefs #2281\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on review of the padding change\n\nDrop two redundant comments, offer the inset tokens in the card story,\nand cover block insets on box and header padding on section.\n\nRefs #2281\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(frontier): drop the sunken panel from the forced-colours story\n\nThe sunken and base surfaces are gone, so the story no longer renders\nthem and its play function must not look for them.\n\nRefs #2281\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(frontier): restore the components table after the rebase\n\nThe rebase onto main left a second copy of the table header in\nAGENTS.md. Rebuild the file from main and reapply the padding wording.\n\nRefs #2281\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(frontier): expect the elevation classes on a surface\n\nMain moved a raised surface onto the elevation tokens, so the default\npadding spec reads those classes.\n\nRefs #2281\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T15:14:35+10:00",
          "tree_id": "154f2b51d9840552786ce743d028b1b28ae8bd62",
          "url": "https://github.com/DavidDudson/pioneer/commit/3a82d50912851e3f10ab699c0ec103f34ec7de1b"
        },
        "date": 1795843313856,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 467,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4400,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1237,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6510,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 210,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f6fe9c168de96c027096ceda7e30c467b16e0c36",
          "message": "refactor(frontier): gap ladder by role, caption and hint tones (#2512)\n\n* refactor(frontier): gap ladder by role, caption and hint tones\n\nAdd GapRole (page xl, card md, list item sm, row sm, text 2xs) and document\nthe ladder in AGENTS.md and on fr-stack's gap. fr-list and fr-description-list\ndefault to sm, item content and inline field stack their text at 2xs. A\ncaption stays subtle (item byline), a field hint becomes muted.\n\nRefs #2284\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on review of the gap ladder\n\nShow the list default gap in the list stories, set the item skeleton's\ntitle gap to 2xs like the item it stands for, shorten the GapRole doc, and\ncover the item byline's tone and gap.\n\nRefs #2284\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T15:34:24+10:00",
          "tree_id": "ec2717dea7362cb3de1bd49d13e1d7d01abfe676",
          "url": "https://github.com/DavidDudson/pioneer/commit/f6fe9c168de96c027096ceda7e30c467b16e0c36"
        },
        "date": 1795846273172,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 467,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4400,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1237,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6510,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2caba9defc7f89e40cd714b6d823431b97214090",
          "message": "feat(frontier): fr-stat, fr-field-group and fr-field-set (#2515)\n\n* feat(frontier): fr-stat, fr-field-group and fr-field-set\n\nfr-stat sets a caption over a tabular figure. fr-field-group owns the md\ngap between fields. fr-field-set is the only owner of fieldset and\nlegend; the no-native-elements ownership map and AGENTS.md say so.\n\nRefs #2292\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(frontier): list fr-stat and field parts in the catalog\n\nAct on review findings: add the three components to the AGENTS.md\ncatalog and drop a comment that restated the class doc.\n\nRefs #2292\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T15:35:00+10:00",
          "tree_id": "bf634174be227103ee354b7a3b4b9ffad023eb4e",
          "url": "https://github.com/DavidDudson/pioneer/commit/2caba9defc7f89e40cd714b6d823431b97214090"
        },
        "date": 1795846485082,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 467,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4400,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1237,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6510,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4f0c8244a0b643da06cbbe0e704dc80bb0f2c991",
          "message": "feat(frontier): fr-table manual sorting, load more and sticky pins (#2516)\n\n* feat(frontier): fr-table manual sorting, load more and sticky pins\n\nAdd manualSorting, hasMore/loadingMore/loadMore, stickyHeader and\nstickyFirstColumn inputs to fr-table. Shift-press on a header adds the\ncolumn to the sort, and sorted columns show their place once there are\nseveral. Stories and specs included; keys in the en bundle.\n\nRefs #2320\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): fr-table rank label and pin isolation\n\nName the sort rank for screen readers, isolate the scroller whenever\nthe first column or header is pinned so its z-index stays inside the\ntable, and cover repeat and removal transitions of a multi-sort.\n\nRefs #2320\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-28T15:35:19+10:00",
          "tree_id": "5b4a8a32c4cebe48fd1848df2f9595675376e179",
          "url": "https://github.com/DavidDudson/pioneer/commit/4f0c8244a0b643da06cbbe0e704dc80bb0f2c991"
        },
        "date": 1795846743084,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 467,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4403,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 207,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1237,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6513,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "63e4d4e8ffba424d8cd466af7bf0678dfdcd7ff1",
          "message": "fix(web): raise the initial bundle budget for the colour scales (#2604)\n\n#2517 moved the palette to 12-step scales per role, which grew the\ninitial styles and put the production build 30 kB over the 1.20 MB\nerror limit (1.23 MB). Warn at 1.20 MB and fail at 1.25 MB so the\nratchet from #1953 still catches the next regression.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T09:08:57+10:00",
          "tree_id": "cca7add28ec3fb7143e92b06b43caed33b43d593",
          "url": "https://github.com/DavidDudson/pioneer/commit/63e4d4e8ffba424d8cd466af7bf0678dfdcd7ff1"
        },
        "date": 1795908081338,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4549,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6680,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 225,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "72622207bda286faac7ccd885512239aa5b44df4",
          "message": "docs(frontier): motion rules in AGENTS.md (#2605)\n\nAdd the Motion section: the four duration and easing roles, what\nenforces them, and the global reduced-motion clamp. Fonts, elevation,\ncolour roles and the theme contract already name their checks.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T09:15:53+10:00",
          "tree_id": "33398875710b9e27305efa6bf73c062b89ff14a4",
          "url": "https://github.com/DavidDudson/pioneer/commit/72622207bda286faac7ccd885512239aa5b44df4"
        },
        "date": 1795908125350,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4549,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 207,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6680,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 226,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6f5725b78687345d31303e237d791c463b74f3ea",
          "message": "docs(frontier): voice and tone guide (#2609)\n\n* docs(frontier): voice and tone guide\n\nOne page for every string in an en bundle: sentence case, verb-first\nbuttons, errors and empty states, rules-term casing, archived not\ndeleted. Linked from frontier's AGENTS.md.\n\nRefs #2384\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(frontier): align AGENTS.md with the voice guide\n\nSplit the errors and empty-states clause, scope \"archived\" to user\ncontent, and drop the stale \"deleting a character\" example.\n\nRefs #2384\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T09:21:38+10:00",
          "tree_id": "364ec7633fc65b43752334d60001b8b2993a5d55",
          "url": "https://github.com/DavidDudson/pioneer/commit/6f5725b78687345d31303e237d791c463b74f3ea"
        },
        "date": 1795908408699,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4549,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6680,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2f976d01666807a3b4f66c1d8550978b2b85b3aa",
          "message": "refactor(frontier): character avatar without HP logic (#2610)\n\n* refactor(frontier): character avatar without HP logic\n\nfr-character-avatar no longer knows hit points or death saves (ADR-0028).\nIt takes a ring (fill, extra, meter tone, label), vignette and darkness\nsteps, and a cue, and draws the ring through fr-icon as a filled band\n(new `fitted` input), so no raw svg is left outside fr-icon. The meter\ntone map is shared as METER_TONES.\n\npio-vitals-avatar in rules/ui owns the HP and wound logic (moved from\nfrontier) with one set of thresholds: BLOODIED_SHARE and DANGER_SHARE\nnow also drive isBloodied in the party avatar. The party row, the sheet\nblock and the GM avatar use it. Message keys move to `rules`.\n\nRefs #2314\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on mob-review findings\n\nRestore forced-colour variants on fitted icons, rename ring shares and\nglyphs, add a step() helper in place of the index fallbacks, give the\nvitals avatar its own Bloodied and Dying keys, reuse the shared\nthresholds in the sheet, trim comments, add a fitted icon story, and\ncover ring maths, clamps and tone boundaries.\n\nRefs #2314\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T12:49:57+10:00",
          "tree_id": "db17799cd6ec76fa25f523677ae8394f5c1b01f6",
          "url": "https://github.com/DavidDudson/pioneer/commit/2f976d01666807a3b4f66c1d8550978b2b85b3aa"
        },
        "date": 1795920889337,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4551,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6679,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "654fcbd4151ab35039694aa81a4783f8fde28795",
          "message": "fix(frontier): keep the word ring out of component comments (#2612)\n\nTailwind reads comments as class candidates, so 'focus ring' emitted a\n.ring utility with a box-shadow and the built-CSS check failed ('shadow\nin output; frontier is flat'). Say 'focus outline' instead.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T12:49:17+10:00",
          "tree_id": "ef2d33452a5cb74ff1cf5b9ddf65fce18e31a2a8",
          "url": "https://github.com/DavidDudson/pioneer/commit/654fcbd4151ab35039694aa81a4783f8fde28795"
        },
        "date": 1795920888876,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4546,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6677,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "83e57e4c7b5c8cbd8e2d827c2ce09775c41106b7",
          "message": "fix(frontier): give the void rune a near-white dark-mode colour (#2613)\n\n--fr-rune-void was black in both modes. The darker dark ladder left it\nunder the contrast target, failing the signal-colours story's axe check.\nA lightness override now takes a value per mode: 0.1 on light, 0.9 on dark.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T12:50:11+10:00",
          "tree_id": "0535128b2d3f79fc6a172f0a93ac609dbd0e8561",
          "url": "https://github.com/DavidDudson/pioneer/commit/83e57e4c7b5c8cbd8e2d827c2ce09775c41106b7"
        },
        "date": 1795920898749,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4551,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6682,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "03f55d76c2c66330630b33081508628c2d482fd4",
          "message": "fix(lint): unexport three symbols nothing imports (#2611)\n\nknip failed lint:workspace on MANIFEST_KEY, TableCellOptions and CellPin,\neach used only in its own file.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T12:49:33+10:00",
          "tree_id": "b5d88993f64a9c42b8e9d5dddb3d3a8f0e72a8a8",
          "url": "https://github.com/DavidDudson/pioneer/commit/03f55d76c2c66330630b33081508628c2d482fd4"
        },
        "date": 1795920918265,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4546,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 224,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6677,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fda3ade9f9eb83559d227affc137e020f72a62fa",
          "message": "refactor(frontier): theme contract and hue-literal lint (#2616)\n\n* refactor(frontier): theme contract and colour-literal lint (#2380)\n\nA theme sets hue, chroma and an optional display face only. check:theme\nand pioneer/no-colour-literal fail any colour literal outside themes and\ngenerated token files. darkness-* and the dice numerals read the new\n--fr-shade and --fr-light tokens instead of black, #111111 and #ffffff.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on review of the colour-literal lint\n\nHex only counts as a colour when it is the whole string, so issue\nnumbers such as #151 no longer trip pioneer/no-colour-literal. Theme\nfiles reject at-rules and top-level declarations. The older themes\nparagraph no longer allows mode-dependent overrides.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T13:10:16+10:00",
          "tree_id": "bc1c089b475d761cbc0cf181fd1decd1381c7465",
          "url": "https://github.com/DavidDudson/pioneer/commit/fda3ade9f9eb83559d227affc137e020f72a62fa"
        },
        "date": 1795922159301,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4552,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 206,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6680,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b90a3d8a86e249ae0b87f0d3e66345a2ac749d2e",
          "message": "test(frontier): spike Vitest browser mode for the specs (#2601)\n\n* test(frontier): add an opt-in browser-mode test target for the specs\n\nSpike: test-browser runs frontier's specs in headless Chromium through the\nAngular unit-test builder's browsers option. The default test target stays\non jsdom.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): run the specs in Chromium, focus the drawer title after display\n\nThe drawer title took focus from an effect that runs before the host's\nown classes apply, so a browser still saw fr-drawer as display: none.\nDefer it to afterNextRender.\n\nThe virtual list spec pins its rows to ROW_PX in the document and waits\na frame in stable(), so the real ResizeObserver agrees with the stubs.\n\nfrontier's test target now sets the unit-test builder's browsers option,\nso the specs run in headless Chromium; the opt-in test-browser target is\ndropped.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test: run every Angular project's specs in headless Chromium\n\nInfer the unit-test builder's browsers option for every project with a\nspec tsconfig, with one shared vitest config that aliases uuid to its\nbrowser build (the node build imports node:crypto).\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T13:09:50+10:00",
          "tree_id": "6d4fb27c41a8977f5eb4b93d8f826bbf7939dcce",
          "url": "https://github.com/DavidDudson/pioneer/commit/b90a3d8a86e249ae0b87f0d3e66345a2ac749d2e"
        },
        "date": 1795922157933,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4551,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 225,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6682,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "76c4d2d5f3645461da13b3722b21d000dc873569",
          "message": "refactor(frontier): fr-sheet shared by modal and drawer (#2614)\n\n* refactor(frontier): fr-sheet shared by modal and drawer\n\nModal and drawer share one header and close button in fr-sheet, one\nshowDialog and one focus-return helper. Both name themselves with\naria-labelledby; the docked drawer is an aside, a dialog only below lg.\nThe resize handle is a directive, the width store a function, and widths\nare measured from the token classes instead of restated in rem.\n\nRefs #2316\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on review of fr-sheet\n\nMeasure the lg size through a w-drawer-overlay token, since w-lg is the\nspacing token and the drawer would never turn into a modal. Give the\naside and the dialog their own title ids, refocus the title when a swap\ndrops focus, move openStorage out of the drawer, and cover the drag and\nthe swap focus in specs.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T13:23:25+10:00",
          "tree_id": "77eb79913d3a6c2b407aba3d6e7b1819752666e3",
          "url": "https://github.com/DavidDudson/pioneer/commit/76c4d2d5f3645461da13b3722b21d000dc873569"
        },
        "date": 1795922880128,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4553,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6684,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7c1b8bdb15318c54e0c4d92bf2ebc3d56cd3366f",
          "message": "docs(claude): drop rule text that lint and checks already enforce (#2621)\n\nDelete rules a deterministic check states itself (curly, await in\nconditions, return types, class tokens, native element ownership,\ninterruptions, theme contract, commit subject). Keep the residue the\nchecks do not say: what to do instead, and unchecked guidance.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T13:40:17+10:00",
          "tree_id": "509cd4f7e6d26fe03975c341433cd82ec8584f41",
          "url": "https://github.com/DavidDudson/pioneer/commit/7c1b8bdb15318c54e0c4d92bf2ebc3d56cd3366f"
        },
        "date": 1795923886782,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4553,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6684,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9fcb5c513b7d53d13b404aab2bbea74d867a2855",
          "message": "feat(character): typed property ids and character and campaign lists (#2615)\n\n* feat(character): typed property ids and character and campaign lists\n\nProperty descriptors and tableFromProperties take a literal id union, so a\ntypo in a column list fails to compile; every rules list is migrated.\nAdd CHARACTER_PROPERTIES and CAMPAIGN_PROPERTIES, and export the filterable\nproperty ids of both lists as Zod enums.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(character): tighten property list comments\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T13:42:58+10:00",
          "tree_id": "a9eae6f7460011e79b207dae8ef94957571c8eae",
          "url": "https://github.com/DavidDudson/pioneer/commit/9fcb5c513b7d53d13b404aab2bbea74d867a2855"
        },
        "date": 1795924127553,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4553,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6684,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "72bc1f24fabb355e9abcc0ad82c0ef4b0c07f9c7",
          "message": "feat(frontier): fr-view-options show, hide and reorder columns (#2618)\n\n* feat(frontier): fr-view-options show, hide and reorder columns\n\nfr-table takes an ordered visibleColumns list in place of the hidden set, the c query param is the ordered visible codes, and the content browser's toolbar chooses its columns with fr-view-options. Old c links with - and ~ marks read as the defaults.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): act on review of the view options\n\nLabel the search, keep group headings and the search box steady, read old marked c links as defaults, place a pinned column before the next listed one, dedupe stored columns, and document the dropdown exception.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): keep the view option column type private\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T13:51:30+10:00",
          "tree_id": "32210aef7159eb7899858c15f0d10f885162ac0c",
          "url": "https://github.com/DavidDudson/pioneer/commit/72bc1f24fabb355e9abcc0ad82c0ef4b0c07f9c7"
        },
        "date": 1795924544557,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4562,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6693,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fd3ca6796b0e2167a632fa52e9c799758c6069fb",
          "message": "feat(frontier): list change, save tick and region swap motion (#2622)\n\n* feat(frontier): list change, save tick and region swap motion\n\nRows, loaded content and the Revert button fade in on the enter pair;\nleaving rows and Revert fade out on the exit pair; the save tick pops.\nOnly opacity and transform move, so nothing reflows. fr-async-list\ntracks rows by entry so a removal moves only the changed row.\n\nRefs #2401\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): put motion on real boxes and opt rows in\n\nfr-button and fr-icon hosts are display: contents, so the Revert fade\nand tick pop had no box to animate. Wrap them in spans. fr-list-item\nmotion is now opt-in (`animated`) so skeleton rows give way at once\ninstead of holding through the exit fade.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(frontier): drop the stale AGENTS.md from the rebase\n\nMain moved the frontier rules to .claude/rules/frontier/; the motion\nnote now lives in theme.md.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T14:00:31+10:00",
          "tree_id": "1b815d1eb630b812f9f2d9c7b9a20b6c31470dcf",
          "url": "https://github.com/DavidDudson/pioneer/commit/fd3ca6796b0e2167a632fa52e9c799758c6069fb"
        },
        "date": 1795925134143,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4562,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6693,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7e6f94c9d2419fde099099403cb8169b43769d86",
          "message": "refactor(frontier): split shell into header, panel and shell (#2623)\n\n* refactor(frontier): split shell into header, panel and shell\n\nfr-shell kept search focus, panel storage, a resize observer and the\nlayout in one component. Each now has an owner:\n\n- fr-shell-header: skip link, brand, crumbs, search open/close and focus,\n  and the header height, reported through heightChange\n- fr-shell-panel: the aside; its minimised state lives in ShellPanelState,\n  provided per shell and shared with the header's toggle\n- fr-shell: layout, main and footer; sets the header and rail height tokens\n\nThe panel toggle is a plain icon button in place of a one-item dropdown,\nso the unused frontier.shell.menu message key is gone.\n\nRefs 2317\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): scope shell services to the shell, apply review\n\nHeaderCrumbs and ShellWidth were root singletons that pages reached\nwithout a shell. fr-shell now provides them, with ShellPanelState, so\neach shell has its own; fr-page and fr-page-header skip them when\nrendered without one.\n\nReview fixes: the toggle label key moves from ShellPanelState to the\nheader, the height handler is named onHeaderHeightChange, the layout\nvariant allowlist matches exactly the two shell files, and the specs\ndrop their casts and check that no toggle shows without a panel.\n\nRefs 2317\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T14:00:52+10:00",
          "tree_id": "d84f53a0fcc1587016652e7ea1b6d3b2b9a068f7",
          "url": "https://github.com/DavidDudson/pioneer/commit/7e6f94c9d2419fde099099403cb8169b43769d86"
        },
        "date": 1795925164401,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4564,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6695,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "43cb46450b7ff7689783d4124a09bd08898f6746",
          "message": "chore(skills): add frontier-taste skill (#2627)\n\nPath-scoped frontier rules load only after a matching file is read, so\nan agent can choose colours, fonts or motion before they apply. The\nskill lists which rule file settles each visual decision and says the\ngeneric frontend-design skill does not apply to a token-only system.\n\nRefs #2386\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T14:01:16+10:00",
          "tree_id": "54696c004d533f0b8fe28a297a90437381fddac0",
          "url": "https://github.com/DavidDudson/pioneer/commit/43cb46450b7ff7689783d4124a09bd08898f6746"
        },
        "date": 1795925218752,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4561,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 224,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6695,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "62ead76e20bf3203ebed69a8ec6ece2968db83e4",
          "message": "refactor(web): remove the field wrappers, migrate features (#2624)\n\n* feat(frontier): fr-field-error text marks the field invalid\n\nAn fr-field-error that carries text of its own now marks its field, and\nso its control, invalid, as an explicit [error] did on the wrappers.\nAdds a signal-forms story and moves the async-form, field-group and\nfield-set stories onto fr-field.\n\nRefs #2300\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(campaign): fr-field in place of the field wrappers\n\nRefs #2300\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(homebrew): fr-field in place of the field wrappers\n\nRefs #2300\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(identity): fr-field in place of the field wrappers\n\nRefs #2300\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(character): fr-field in place of the field wrappers\n\nRefs #2300\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(play): field errors through fr-field DI\n\nRefs #2300\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): remove the field wrappers\n\nDeletes BoundField and the text, number, text-area, segmented,\ntoggle-button, refreshable and picker field wrappers. Features compose\nfr-field with a control and its parts. Updates the docs, the lint\nmessage and its fixtures.\n\nCloses #2300\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor: act on review of the field migration\n\nKeep fr-field-error mounted at the explicit-error sites so the live\nregion exists before its text arrives, and give the error-text\nregistration its own method on Field.\n\nRefs #2300\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(claude): wrap the form-field rule at 120 columns\n\nRefs #2300\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T14:01:57+10:00",
          "tree_id": "a723d3a6b254303c385a53a646eb8f81ec9ca5f5",
          "url": "https://github.com/DavidDudson/pioneer/commit/62ead76e20bf3203ebed69a8ec6ece2968db83e4"
        },
        "date": 1795925235847,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4555,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6688,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a43ecd7a02886882d45c4d31010cb9891e28f5a0",
          "message": "feat(frontier): APCA contrast gate over every theme and mode (#2628)\n\n* feat(frontier): APCA contrast gate over every theme and mode\n\ncheck:contrast now holds each declared pair to its WCAG 2 ratio and an\nAPCA Lc minimum chosen by its use (body 75, UI 60, large 45, non-text\n30). WCAG 2 stays the pass condition where axe applies it; Lc flags\npairs that pass on ratio but read poorly, as thin serif on dark does.\nEach failure lists both numbers, and every Theme and ColorMode is\nwalked, so a new theme joins the gate with no code change.\n\nAbout 20 dark pairs failed Lc, so dark ramp steps 10-11 (neutral) and\n9-11 (accent, danger, success, info) are lighter. ADR-0090 records it.\n\nRefs #2366\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): name the contrast ratio floor and test APCA edges\n\nRename the pair floor to minimumRatio beside minimumLc, trim the\ncontrast-pairs header, and add tests for APCA channel weights, the\nlow-clip in both polarities and the exact-minimum boundary. ADR-0090\nnow lists the chart series, cue text and focus ring that shift with\nthe dark retune.\n\nRefs #2366\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): keep contrast use and minimums module-private\n\nknip flags them as unused exports; only contrast-pairs.ts reads them.\n\nRefs #2366\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T14:27:01+10:00",
          "tree_id": "0b007d0a394292470fa67fa7abe645d02dd85495",
          "url": "https://github.com/DavidDudson/pioneer/commit/a43ecd7a02886882d45c4d31010cb9891e28f5a0"
        },
        "date": 1795926674410,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4555,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6688,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 210,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5bbf2a8cb4f5034631ad10369c6dc8f3e3786bc7",
          "message": "refactor(rules): one generic table picker replaces 13 pickers (#2629)\n\n* refactor(rules): one generic table picker replaces 13 pickers\n\nThe 13 per-entity table pickers were copies of one component: each\nwrapped fr-picker, built its columns from a property list and re-read\nthe translator, with its own search and sort helper.\n\npio-table-picker takes the rows, a property list and the column ids.\nSearch and sort are generic, ordered by each property's kind. Rank and\nrarity move to a RankedLabel kind so they still sort by their order,\nnot their words. Every picker now has the loading input, the deity\npicker included.\n\nCloses #2331\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): act on review of the generic table picker\n\n- Focus the search box of the language add flow through\n  pio-table-picker; the old pio-language-picker selector matched nothing.\n- Keep NamedRow, Say and typedLoreRow out of the public index, since no\n  library outside rules-ui uses them.\n- Cover typedLoreRow's rules and the order of every rank and rarity.\n- Shorten the typedLoreRow doc comment.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T16:20:06+10:00",
          "tree_id": "458deba46a0269a1e296dcdabe82a2fc18755e7c",
          "url": "https://github.com/DavidDudson/pioneer/commit/5bbf2a8cb4f5034631ad10369c6dc8f3e3786bc7"
        },
        "date": 1795933452882,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4536,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6669,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5c2131ad233fc0fb4e4b1453eb8fe0ac91707ef2",
          "message": "feat(review): pioneer-visual review persona (#2630)\n\n* feat(review): add pioneer-visual review persona\n\nLint covers raw values, but nothing reviewed visual intent. The persona\nchecks elevation, motion roles, numerals, colour and font roles, status\nroles and voice on UI diffs. theme.md gains the rule that status roles\nmean state, never decoration, so that check has a written source.\n\nRefs #2387\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(review): widen pioneer-visual guard, cite build.md\n\nThe guard now covers every ui and feature lib, matching pioneer-frontier,\nso UI diffs outside libs/rules are reviewed. The shadow ban cites its\nsource in build.md, which the persona may now read. The code reference\nrule is spelled out, because the relative link did not resolve from a\nrepo-local persona.\n\nRefs #2387\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T22:40:25+10:00",
          "tree_id": "ac605ab922905e9ebc5abc0dd37426be4ee967db",
          "url": "https://github.com/DavidDudson/pioneer/commit/5c2131ad233fc0fb4e4b1453eb8fe0ac91707ef2"
        },
        "date": 1795956273635,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4539,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6672,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a7b3627094b5bf8d1ee2feb58c832783d5a6e61b",
          "message": "feat(web): view transitions between routes (#2631)\n\nRoute changes cross-fade only fr-shell's main through withViewTransitions.\nThe first load, reduced motion, query-only and drawer-only changes and a\ngesture the browser already animated play nothing. ADR-0090 records it.\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T22:40:10+10:00",
          "tree_id": "570479fe911aa827cd3d4180afc7d1d9506b5c5c",
          "url": "https://github.com/DavidDudson/pioneer/commit/a7b3627094b5bf8d1ee2feb58c832783d5a6e61b"
        },
        "date": 1795956275632,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4539,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6672,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f8ec0a641ba0a4bbe10ea341d2051ea8b0dc6df3",
          "message": "refactor(frontier): inline-field provides a Field context (#2632)\n\n* refactor(frontier): inline-field provides a Field context\n\nfr-inline-field rendered its own caption and every editor repeated the\nlabel as ariaLabel and hand-wired value, committed and cancelled.\n\nFieldContext is now the DI contract that Field and InlineField both\nprovide, so fr-label and controls take their id, label text,\ndescription and invalid state from either. The frInlineEditor directive\nbinds the control it sits on to the field's InlineEdit; controls opt in\nwith provideInlineEditable. The focus selector no longer lists the\nbanned select. All hand-wired usages are migrated.\n\nRefs #2303\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): apply review fixes to inline editor\n\nName the directive file *.directive.ts like its siblings, drop its\nunchecked TValue generic and the INLINE_EDITABLE barrel export, trim two\ncomments, and cover a toggle pressed inside an inline field.\n\nRefs #2303\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T22:40:46+10:00",
          "tree_id": "5a3aae05bf36fdefa234fa27c61fb60e51891f32",
          "url": "https://github.com/DavidDudson/pioneer/commit/f8ec0a641ba0a4bbe10ea341d2051ea8b0dc6df3"
        },
        "date": 1795956343335,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4539,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6668,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7117ba5d0ec8e9022336d7e5116c7721b100347d",
          "message": "feat(lint): transitions and keyframes must use motion tokens (#2633)\n\n* feat(lint): transitions and keyframes must use motion tokens\n\n`pioneer/class-tokens` now fails a duration-*, ease-*, animate-* or\ntransition-* utility that is not a motion token, an --animate-* token or\na frontier transition utility. Every @keyframes in frontier.css is listed\nin motion-keyframes.ts with its token (all emphasis uses), shown in the\nMotion story, and checked against the built CSS by verify-styles, which\nprints the keyframe and token table.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(lint): derive motion roles from one list and list every keyframe\n\nMOTION_ROLES comes from MotionToken, the registry gets a named type and\nits doc comment, and keyframe names ignore comments. The built-CSS check\nnow prints every registered keyframe, marking any the build left out.\nA test also checks every allowed transition utility still exists.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T22:47:08+10:00",
          "tree_id": "4721afdfb7c1482ab895ca7f43c2ed0e52026b85",
          "url": "https://github.com/DavidDudson/pioneer/commit/7117ba5d0ec8e9022336d7e5116c7721b100347d"
        },
        "date": 1795956688196,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4539,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6668,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b5ea0bf730e8d4a2332e198c69c01c1f63ce724f",
          "message": "fix(content): import legacy ammunition and spells the importer dropped (#2636)\n\nPre-remaster Foundry (5.16.1) keeps ammunition as a consumable of category\n\"ammo\" with a camelCase stackGroup, so the consumable schema rejected it and\n14 core-rulebook and secrets-of-magic entries were left out as no-kind-data.\nMap it to the ammunition category and its kind. Interval heightening with an\nempty formula (Cast into Time) no longer invalidates the spell.\n\nAdds 9 core-rulebook and 5 secrets-of-magic legacy entries.\n\nCloses #1890\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T22:56:55+10:00",
          "tree_id": "0f6449e4049ba66d15e3562cdcbe36cc33f5e1cc",
          "url": "https://github.com/DavidDudson/pioneer/commit/b5ea0bf730e8d4a2332e198c69c01c1f63ce724f"
        },
        "date": 1795957363514,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4539,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6669,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 225,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "838b547b689a39c6b6b44e58fe91a62c54f752ec",
          "message": "fix(frontier): select, segmented and pips defects (#2637)\n\n* fix(frontier): select, segmented and pips defects\n\n- select: Escape only fires cancelled when the list is closed; the\n  caret is a Lucide icon, not the raw glyph\n- segmented: a radiogroup of radios with aria-checked, not a toolbar\n  of pressed buttons\n- pips: a group named through the frontier.pips.place message key\n- segmented and pips: the field's control id sits on the first button,\n  so the label's for points at a real control\n- date: spec for six-digit years\n\nRefs 2306\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): update segmented consumers to the radio contract\n\nReview fixes: the segmented, table-density and forced-colours stories\nand the table-density spec read aria-pressed on fr-segmented options;\nthey read aria-checked on radios now. Rename fr-button's role input to\noptionRole, and cover the field control id on the first option and pip.\n\nRefs 2306\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T22:57:17+10:00",
          "tree_id": "ba3e65d890fa1cc37da9b1b614199361a39b6140",
          "url": "https://github.com/DavidDudson/pioneer/commit/838b547b689a39c6b6b44e58fe91a62c54f752ec"
        },
        "date": 1795957665728,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4541,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6671,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 225,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5f01779efabb859505417c451c6bb38b7a89e671",
          "message": "fix(character): roll history spec isolates its store, drawer tracks entries (#2644)\n\nThe roll history spec ran against the browser's IndexedDB, so rolls from one\ntest showed up in the next (Athletics listed twice, three breakdowns for two\nrolls). Each test now gets its own memory store. The header test also waits for\nthe deferred last-roll card instead of assuming it is there, and the drawer\ntracks rows by entry so a recompute no longer recreates every row (NG0956).\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:11:40+10:00",
          "tree_id": "3fa242717e95f8e7df566504bb8711fa4a68fb2b",
          "url": "https://github.com/DavidDudson/pioneer/commit/5f01779efabb859505417c451c6bb38b7a89e671"
        },
        "date": 1795958553088,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4541,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6671,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fea696ce9a9dcf3b38bae6cf4164a84ca20ab3cf",
          "message": "fix(rules-ui): bind the NoHitPoints story's required inputs (#2643)\n\n`argsToTemplate` leaves out undefined args, so `max` (a required input) was\nnever bound and Vitest caught an unhandled NG0950, failing\nrules-ui:test-storybook shard 2 on main.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:11:54+10:00",
          "tree_id": "41691e26c98faef095d7a22529e18936e31b4096",
          "url": "https://github.com/DavidDudson/pioneer/commit/fea696ce9a9dcf3b38bae6cf4164a84ca20ab3cf"
        },
        "date": 1795958758966,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4541,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6671,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "17927d9589e1f75c8f82afd88e0602ddc5bca90b",
          "message": "test(character): sheet specs wait for the deferred sheet blocks (#2645)\n\nThe sheet page defers its form, last roll and drawers until the browser is\nidle. Under Vitest browser mode the idle callback fires later than the old\njsdom fallback did, so specs that queried those blocks straight after\nopenSheet found nothing. openSheet now renders the deferred blocks before it\nreturns. The inventory spec looked for any fr-alert, which now matches the\nalways-rendered field error live region; it checks for the note's text.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:12:10+10:00",
          "tree_id": "6b0086b864e6f5cf42aa3e2176ebe7af10a2c75a",
          "url": "https://github.com/DavidDudson/pioneer/commit/17927d9589e1f75c8f82afd88e0602ddc5bca90b"
        },
        "date": 1795958938665,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4541,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6671,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9efdbd4faa6b0ab0eb676135fd4e6cadc1af6149",
          "message": "fix(frontier): drop two unused exports knip flags (#2638)\n\nlint:workspace fails on main: `COLUMNS` in picker-testing.ts and the\n`MotionKeyframe` interface are exported but only used in their own file.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:12:52+10:00",
          "tree_id": "b1cbebbb4415d3c589204f23287e135579fada47",
          "url": "https://github.com/DavidDudson/pioneer/commit/9efdbd4faa6b0ab0eb676135fd4e6cadc1af6149"
        },
        "date": 1795959100928,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4546,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6676,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 1813,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2a7f59e8eff9f84e98cec48c7d0d7ca8fbc404ed",
          "message": "feat(content): content browser filters through the chip bar, server side (#2641)\n\n* feat(content): content browser filters through the chip bar, server side\n\nThe content browser lists, filters, sorts and counts on the server:\nthe list pages from GET /content/entries, each property's values and\ncounts come from GET /content/facets, and the chip bar edits the\nfilters (several chips per property, including and excluding). A\nvalue a link excludes that the server counted none of stays in its\nfield, so the chip can be opened and cleared. The URL uses the\nfilter codec. pio-facet-filter and client-side filtering are gone\nfrom the browser.\n\nCloses #2342\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): keep the last list while the next loads\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:12:47+10:00",
          "tree_id": "40b54bb71e41e9c4b84dcac850d560b02cafd1d2",
          "url": "https://github.com/DavidDudson/pioneer/commit/2a7f59e8eff9f84e98cec48c7d0d7ca8fbc404ed"
        },
        "date": 1795959404997,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4546,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6676,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d48aed855203664af59609193e6383e9c70323ba",
          "message": "fix(frontier): built-css check passes again (#2635)\n\nTailwind read the avatar's `ring` input as the ring utility and emitted a\nbox-shadow rule, and `.bg-surface-raised` is no longer used by any component,\nso `web:verify-styles` failed on main. Block `ring` from the scanner and\nrequire `.bg-elevation-raised`, which components do use.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:13:04+10:00",
          "tree_id": "31bb047e96207e760a07ab406963d37e7b1720dc",
          "url": "https://github.com/DavidDudson/pioneer/commit/d48aed855203664af59609193e6383e9c70323ba"
        },
        "date": 1795959634960,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4543,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6673,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 206,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b8e9edf70f242c9a4e5634e70a1caaed73c2f4d5",
          "message": "ci(dependabot): tell Dependabot the repo is managed by Bun (#2649)\n\nDependabot's security update job fails on every run: \"Dependabot detected that\nBun is misconfigured in this repository ... Set package-ecosystem: bun\". There\nwas no dependabot.yml, so it defaulted to npm_and_yarn. Declare the bun\necosystem, with the version update PR limit at 0 so only security updates open\npull requests.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:20:44+10:00",
          "tree_id": "419b1c1ce3f4e2af25934c32b29bb2db46047b97",
          "url": "https://github.com/DavidDudson/pioneer/commit/b8e9edf70f242c9a4e5634e70a1caaed73c2f4d5"
        },
        "date": 1795959747292,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4543,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6673,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8020b1347c3a9acf3c7ce8a36297dbe92ae15f08",
          "message": "feat(content): Animist apparitions grant their Lore skills (#2652)\n\n* feat(content): Animist apparitions grant their Lore skills\n\nApparition Attunement, Third Apparition and Fourth Apparition each get a\nChoiceSet and GrantItem for an apparition, as a druid's order does, and a\nChoiceSet for the primary one among those attuned. Each of the 11\napparitions trains its two Lores with Proficiency elements, so the Lores\nare proficiencies and not skill-slot picks. Volcano, River and\nBattlegrounds Lore get the statistics no pack had.\n\nThe Pathbuilder import attunes the apparitions whose Lores the export\nlists before it places skills, so Briar Rose's Crafter in the Vault,\nCustodian of Groves and Gardens and Reveler in Lost Glee give her six\nLores and no longer starve her skill slots. The golden test pins the new\nskill differences.\n\nRefs #2519\nRefs #1589\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): tolerate odd Lore names and tighten apparition placement\n\nReview fixes: a blank or over-long exported Lore name is skipped instead\nof throwing, the picks get a named type, and the golden test asserts the\nCrafter pick per slot, including the primary.\n\nRefs #2519\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:21:24+10:00",
          "tree_id": "7a799522b456614503f33e1b5f3a44cffed94e00",
          "url": "https://github.com/DavidDudson/pioneer/commit/8020b1347c3a9acf3c7ce8a36297dbe92ae15f08"
        },
        "date": 1795959751518,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4544,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6674,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "32c0fa031ba70f6094ed7dc37a4bf7a864397740",
          "message": "feat(importer): psychic class with a chosen key attribute (#2650)\n\n* feat(importer): append left-out entries to a committed pack\n\nA translator change that clears a no-kind-data or unresolved-reference\nleft-out had no way into a committed pack: apply-rules only touches\nentries already there. --append-entries adds the entries the backlog\nlists as left out and the import now translates, and swaps their backlog\nitems for the import's. Committed entries are written back as read.\n\nRefs #1185\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(importer): psychic class with a chosen key attribute\n\nA class may leave keyAttribute empty when a class feature chooses it; the\npsychic's subconscious mind features already add Charisma or Intelligence\nthrough keyAttributeOptions. The class, its archetype and 7 feats leave\nthe dark-archive-remastered backlog and join the pack.\n\nRefs #1185\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): act on review of the append-entries mode\n\nType ClassOption.keyAttribute as a possibly empty list, read only the\npack and slug in importableEntries, say when nothing is importable,\ncover another pack's backlog item with the same slug, and describe\n--append-entries in content-model.md.\n\nRefs #1185\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:21:45+10:00",
          "tree_id": "a915505bac66861816f2d6817da985ad7a757c36",
          "url": "https://github.com/DavidDudson/pioneer/commit/32c0fa031ba70f6094ed7dc37a4bf7a864397740"
        },
        "date": 1795959802264,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4546,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6676,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2544d7f45da1215d719150c66bee1076d31d2a6c",
          "message": "feat(character): character list as a property table (#2634)\n\n* feat(character): order the list by level and last update\n\nAdd level and updated-at to CharacterSort, with an index each.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(character): character list as a property table\n\nThe list and the campaign attach picker build their columns from\nCHARACTER_PROPERTIES. The list sorts on the server, keeps the order in the\naddress, and hides columns through the view options.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(character): review fixes for the property table list\n\nKeep ancestry and class sorting in the attach picker, shape the loading\nstate like the table, hide the empty table above the empty state, and drop\nthe level index the new sort index replaces.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(character): review feedback for the property table list\n\nGive each character property a code and let the optional ones hide, so\nthe view options work. Compare updated-at as instants, load the character\nmessages on campaign routes, show a skeleton while the ancestry loads, and\nwire sorting on the loading table. Move the sort indexes to migration 0051.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:22:33+10:00",
          "tree_id": "b821ecd79fa128b35e2d6ee046556cb2dd24d5cc",
          "url": "https://github.com/DavidDudson/pioneer/commit/2544d7f45da1215d719150c66bee1076d31d2a6c"
        },
        "date": 1795959816426,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 476,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4550,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6679,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "613f2afd0134463f26c18f83b97f0dce8437ab30",
          "message": "test(frontier): list item spec matches the row markup (#2646)\n\nfr-list-item is a row now: its host carries the row's padding class and wraps\nits parts in a div. The spec asserted the exact class name and no children.\nIt now checks the list-item class and that the host holds no <li>, which is\nwhat it was written to guard.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:22:51+10:00",
          "tree_id": "b8042da71a7ccb0c5e62cd1bf203910189ab25c7",
          "url": "https://github.com/DavidDudson/pioneer/commit/613f2afd0134463f26c18f83b97f0dce8437ab30"
        },
        "date": 1795959825257,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 476,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4550,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6679,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cf0af4ba94634689bd2af29426586c024cae75a9",
          "message": "test(frontier): story tests wait for what they assert (#2647)\n\nfrontier:test-storybook fails on main. Four stories raced or lagged the code:\n- shell-header stories lacked the HeaderCrumbs and ShellWidth providers the\n  header injects since the shell split.\n- drawer Overlay stories looked the dialog up before it rendered.\n- section AsyncLoaded asserted visibility while the data was still fading in.\n- table Density looked for a button; the segmented control is a radio group.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:23:30+10:00",
          "tree_id": "f33638d0f10cbc8dec8f6d0a56eb563168f32aa9",
          "url": "https://github.com/DavidDudson/pioneer/commit/cf0af4ba94634689bd2af29426586c024cae75a9"
        },
        "date": 1795959829176,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 476,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4550,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6679,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 1645,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "61c673509252fe947b402c35ac503b55a368601f",
          "message": "test(content,legal): story tests wait for visibility (#2648)\n\ncontent-ui and legal-ui story tests fail on main: the content fades in with\nthe region-swap motion, so toBeVisible failed on elements still at opacity 0.\nThe assertions retry with waitFor.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:22:17+10:00",
          "tree_id": "6f7d0f35458c493d98698601d6237e1edf94a4d9",
          "url": "https://github.com/DavidDudson/pioneer/commit/61c673509252fe947b402c35ac503b55a368601f"
        },
        "date": 1795959870090,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 475,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4546,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 226,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6673,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ef0d29d86a903594bf95e9fa1c74ceac815c1c6b",
          "message": "feat(importer): resolve item and spell refs creatures name (#2654)\n\n* feat(importer): resolve creature item and spell references\n\nAn embedded creature item keeps the compendium UUID it was copied\nfrom, so resolve by that first, then by Foundry slug, then by name.\nStrip every trailing parenthesised note from a spell name, not only\nthe last.\n\nAn item or spell still unresolved is reported with a reason: a\ngenerated item (scroll, wand, rune-etched weapon), a book with no\nregistered pack (named), or the creature's own item. Across the 57\npacks the dry run drops from 1549 unresolved item and spell\nreferences to 312, each with a reason.\n\nRefs #2561\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(importer): tidy creature reference resolver after review\n\nRename the generated-name patterns, reduce the constant-spell check to\na predicate, drop floating doc comments, and cover constant spells,\ncopied-from-actor items and book-less sources with tests.\n\nRefs #2561\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:23:14+10:00",
          "tree_id": "c20b49f99f31f29df90148e64eee883eefa5ab8a",
          "url": "https://github.com/DavidDudson/pioneer/commit/ef0d29d86a903594bf95e9fa1c74ceac815c1c6b"
        },
        "date": 1795959880885,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 476,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4550,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6679,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 223,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "41ecd80ac195cf9acd57f2a44bd5a2b2bd2f5d77",
          "message": "feat(frontier): Veil, a cool dark and light theme (#2665)\n\n* feat(frontier): Veil, a cool dark and light theme\n\nCool blue-slate neutrals with a violet-leaning accent, as themes/veil.css\n(hue and chroma parameters only), a Theme member, a theme-menu entry with\nits en name, and a boot-script allow-list so a stored veil applies before\nfirst paint and an unknown stored value starts on frontier.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on mob-review findings for Veil\n\nBoot allow-list is one array with a pointer to Theme, the theme guide\nlists it as a step, ThemeStore gets a stored-Veil case, the dropdown\nspec picks Veil by label, and a stale comment in the contrast check goes.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:31:34+10:00",
          "tree_id": "f1363ef49160f36d8e43b3810fc12be1d29cb146",
          "url": "https://github.com/DavidDudson/pioneer/commit/41ecd80ac195cf9acd57f2a44bd5a2b2bd2f5d77"
        },
        "date": 1795959889414,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 476,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4550,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6680,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 210,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8f86ad2a735e251ad02004434ee313f8927c823b",
          "message": "ci: run the rules-to-UI audit on content and engine PRs (#2680)\n\n* ci: run the rules-to-UI audit on pull requests touching content or the engine\n\nReport only, like content coverage: job summary plus rules-ui-audit.txt artefact, never fails the build.\n\nRefs #2664\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* ci: keep the audit summary when the audit exits non-zero\n\nRefs #2664\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:55:31+10:00",
          "tree_id": "7bc76aae93b52a318c7a44fb9ecffd2aa9ff70e0",
          "url": "https://github.com/DavidDudson/pioneer/commit/8f86ad2a735e251ad02004434ee313f8927c823b"
        },
        "date": 1795961154356,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 476,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4550,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 210,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6680,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "eb308e0248d6ad577d02eebedf6ed1899ef1eb2d",
          "message": "feat(campaign): filter and page the campaign list (#2674)\n\n* feat(campaign): filter and page the campaign list\n\nGET /campaigns takes validated filters and a page and answers with a\npage and its total, like the character list. The member count filters\nthrough a correlated count, so the filter column may now be an SQL\nexpression. The list page gets a name search and paging.\n\nRefs #2607\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(campaign): act on review of the campaign list page\n\nShow the empty and no-matches states with fr-empty-state and a Clear\naction, and hold them back while placeholder data is on screen. Bound\nPageNumber so a huge page is a 400, not a database error. Add a full-page\nboundary test against Postgres and trim comments.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:55:41+10:00",
          "tree_id": "b959f2f628d6f7be237f5b014f391e5fe4f0393f",
          "url": "https://github.com/DavidDudson/pioneer/commit/eb308e0248d6ad577d02eebedf6ed1899ef1eb2d"
        },
        "date": 1795961235998,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 476,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4550,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6680,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 223,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fa9e6ae8fd4f2cc51b68a12f2687aecb79f5c455",
          "message": "fix(character): offer a cleric only deities with a divine font (#2672)\n\nThe generator could give a cleric the Atheists and Free Agents philosophy,\nwhich has no divine font. The divine font and divine skill choices then had\nno candidates and the font's spell slots stayed open, so the Generation\nsweep's property test failed on seed 1928365696 (a level 1 cleric).\n\nThe sheet's deity picker already disables deities without a font for a\ncleric. The generator now offers a cleric only deities with a font too, and\na regression test pins the failing seed.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:55:53+10:00",
          "tree_id": "95f0d4095228171967690490bbee5a82952eab78",
          "url": "https://github.com/DavidDudson/pioneer/commit/fa9e6ae8fd4f2cc51b68a12f2687aecb79f5c455"
        },
        "date": 1795961300592,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 476,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4550,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 224,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1265,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6680,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 210,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9d1bc77678c530610b24f9c0298af8a14fa3b395",
          "message": "feat(character): characters list filters through the chip bar (#2673)\n\n* feat(character): characters list filters through the chip bar\n\nReplace the list's bespoke search, option pickers, number inputs and\nprev/next paging with the chip filter bar (level, class, ancestry) and a\nname search over the sortable table. Filters, search and order live in the\naddress (f, q, s), the server filters and orders, and pages load in place.\n\nThe table view moves to a presentational pio-character-list-view in a new\ncharacter-ui library with a story. Old minLevel/classId/name/page links now\nopen the unfiltered list.\n\nCloses #2345\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(character): characters list review fixes\n\nCompose the character UI Storybook, keep an old empty answer from reading\nas the new criteria's while it loads, leave sort out of the facet key, and\nreset value pages when the search changes.\n\nRefs #2345\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:56:21+10:00",
          "tree_id": "4c9d5b879eb12b35c98c92e43db95562d027f4ae",
          "url": "https://github.com/DavidDudson/pioneer/commit/9d1bc77678c530610b24f9c0298af8a14fa3b395"
        },
        "date": 1795961399743,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4552,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 210,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6687,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6214b0c90d5fe1d00e81961d4cdfd7859627acf7",
          "message": "feat(rules): add the rule elements Foundry has and Pioneer lacks (#2679)\n\n* feat(rules): DexterityCap and MultipleAttackPenalty reach the engine\n\nFoundry's DexterityModifierCap translates to DexterityCap, and the lowest cap\nin play joins the armour's. MultipleAttackPenalty reads Foundry's selector and\nsets a Strike's penalty (best step wins, the third takes twice the second).\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(rules): LoseHitPoints costs Hit Points and can be unrecoverable\n\nAdds the LoseHitPoints rule element (Foundry's, with recoverable). The engine\nreports what active elements cost and what healing cannot restore; applying an\neffect on the server takes the new loss as damage (temporary Hit Points are\nleft alone) and healing keeps damage at the unrecoverable amount. Drained's\nLoseHitPoints is dropped as covered by its max-HP modifier.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(rules): SpecialStatistic gives modifiers a class-DC statistic\n\nAdds the SpecialStatistic rule element for a statistic that extends the class\nDC (a kineticist's impulse attack and DC). The engine derives a check and a DC\nunder <slug>-attack-roll / <slug>-check and <slug>-dc, so modifiers and notes\non them reach something. The translator maps a class slug in extends to the\nclass DC; class-spell, itemCasting and statistics that extend nothing stay in\nthe backlog.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs: record the decisions for the Foundry rule elements Pioneer lacked\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): import the rules of the four new elements\n\nRe-imports the rules of DexterityModifierCap, MultipleAttackPenalty,\nLoseHitPoints and SpecialStatistic that the translator now covers into the\ncommitted entries (player-core, player-core-2, impossible-magic,\nrage-of-elements) and clears the backlog gaps they answer.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): keep SpecialStatistic to rolled class statistics\n\nOnly an attack-roll or check extending a class becomes a class DC statistic, and healing from any command respects unrecoverable Hit Points.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:56:48+10:00",
          "tree_id": "5583cb0d8859986932da54dda46d3584097ecccd",
          "url": "https://github.com/DavidDudson/pioneer/commit/6214b0c90d5fe1d00e81961d4cdfd7859627acf7"
        },
        "date": 1795961459561,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4555,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 223,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6690,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "956abdf626ee9f727dc23a4280291b716e57ef85",
          "message": "feat(rules): evaluate SubstituteRoll rule elements (#2681)\n\n* feat(rules): evaluate SubstituteRoll rule elements\n\nThe engine now collects a SubstituteRoll that reaches a check, with its\npredicate status, beside RollTwice and AdjustDegreeOfSuccess. The roll\ncard words it (\"Substitute roll: treat the die as 10\") and a conditional\none marks the roll button with an asterisk.\n\nCloses #2656\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): word a substituted roll as optional\n\nA SubstituteRoll such as Assurance is a choice, so the roll card says\n\"you can use 10 in place of the die\". Also re-wrap an over-long doc\ncomment.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-29T23:57:16+10:00",
          "tree_id": "5caedd7c60ea6a7ca6105ea9c16da21181d7700b",
          "url": "https://github.com/DavidDudson/pioneer/commit/956abdf626ee9f727dc23a4280291b716e57ef85"
        },
        "date": 1795961523965,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4556,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6691,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 1667,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4b16487f64c354dccb362e0bd263d731f6cc0a2f",
          "message": "feat(sheet): entry previews word vitals and form effects (#2683)\n\n* feat(sheet): entry previews word vitals and form effects\n\nPreviewing an entry that gives temporary Hit Points, fast healing or\nregeneration, a size, a battle form or actor traits now words it instead\nof saying \"not summarised\". Each has an EffectLine; the entry preview\nwords it in both modes, with en message keys.\n\nFast healing and temporary Hit Points a larger one beats are suppressed,\nas the sheet counts them. Closes #2661.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(sheet): act on review of vitals previews\n\nA trait an element both adds and removes is only removed. Size steps of\n0 read as no change. Tests for fast healing stacking, an amount with no\nvalue and one-sided trait wording.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* chore(engine): allow vitals-in-play its length\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(engine): keep the amount scope private\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-30T07:28:11+10:00",
          "tree_id": "9bfe551059e8039daace681ac286f7cbf1d08408",
          "url": "https://github.com/DavidDudson/pioneer/commit/4b16487f64c354dccb362e0bd263d731f6cc0a2f"
        },
        "date": 1795987938805,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4561,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6696,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3f61fb68dfe2ab1e073299aadae22173123b260a",
          "message": "fix(knip): drop nine exports nothing imports (#2684)\n\nLint workspace fails on main: knip flags nine exports that nothing imports,\nfrom recent merges. Make each module-private (or drop the re-export):\nBROWSE_PACK, ValueLabel, hitPointLossIn, the five translate-modifiers\nhelpers and the AttackPenalty re-export.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-30T07:28:36+10:00",
          "tree_id": "3a67236661bd50b6aa9d9e6f7b7b0b6267b6ae5d",
          "url": "https://github.com/DavidDudson/pioneer/commit/3f61fb68dfe2ab1e073299aadae22173123b260a"
        },
        "date": 1795987976518,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4561,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6696,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6398543f58a399772784106962038de34436c17a",
          "message": "feat(importer): map or drop the enricher parameters kept as text (#2682)\n\n* feat(importer): map or drop the enricher parameters kept as text\n\nCheck options such as inflicts:* map even beside area-effect, and an\naction macro resolves through the entries other official packs\nimported. Parameters Pioneer's nodes have no place for (traits, damage\noptions, roll DCs, @Embed, a table class) are dropped on purpose with\na reason and listed apart from the gaps in the dry-run report.\n\nRefs #2657\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): link @Embed targets instead of dropping them\n\nReview of the enricher change found @Embed lost the embedded text while\nclaiming a link. It now reads as the @UUID link it names: a Ref when the\ntarget is imported, else reported by pack. Also narrows the reads-actor\nDC match to known roots, shares the dropped-entry format and adds tests\nfor the still-reported paths.\n\nRefs #2657\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): read the uuid= form of @Embed\n\nFoundry accepts @Embed[uuid=<uuid> inline] as well as the positional\nform; the keyed form never matched an imported entry.\n\nRefs #2657\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-30T07:27:40+10:00",
          "tree_id": "88c1827a9cc96d659d7866cd6b3d13de349ac26a",
          "url": "https://github.com/DavidDudson/pioneer/commit/6398543f58a399772784106962038de34436c17a"
        },
        "date": 1795987991529,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4556,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 231,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6691,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5acbd0468d8cc6073e671b0ee0a47c9ae48aa09b",
          "message": "feat(frontier): environment theme family and menu grouping (#2685)\n\n* feat(frontier): environment theme family and menu grouping\n\nAdd a THEMES registry (name, family, message key) that Theme derives from, so the\ncontrast gate, theme store and Storybook pick up a new theme without changes. The\ntheme menu groups themes by ThemeFamily through a new fr-dropdown-group and hides\na family with no themes. tools/theme-registry.test.ts fails when a registered\ntheme lacks its CSS file, import or boot allow-list entry.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on theme registry review findings\n\nName the registry field labelKey, caption each dropdown group through\naria-labelledby, list fr-dropdown-group in the component rules, and pin\nthe Theme key derivation and the menu caption with tests.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-30T07:29:00+10:00",
          "tree_id": "a7f750fa46a47c6e4e5b1432d69a3dd96226a058",
          "url": "https://github.com/DavidDudson/pioneer/commit/5acbd0468d8cc6073e671b0ee0a47c9ae48aa09b"
        },
        "date": 1795987999213,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4563,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6698,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fa13729c972f0c87a08f93987a42b33b97b42b0f",
          "message": "feat(tools): rules-to-UI audit of content and presentation gaps (#2688)\n\n* feat(tools): rules-to-UI audit of content and presentation gaps\n\nWalks the import backlogs, committed packs, rule element registry and\nUI sources and prints two ranked tables: content gaps (rules the import\nor engine drops) and presentation gaps (engine output nothing renders).\nText matching only, so rows are leads to confirm in code.\n\nRun with `bun run audit:rules-ui [--top N]`.\n\nRefs #2664\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(tools): apply review nits to rules-to-UI audit\n\nShare flattenRules in schemas, skip comparison operands when collecting\nroll options, escape table cells, validate --top, and cover the roll\noption classification with tests.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-30T07:29:24+10:00",
          "tree_id": "b38c3036b975690f36925ed71a227e1f15eea3a1",
          "url": "https://github.com/DavidDudson/pioneer/commit/fa13729c972f0c87a08f93987a42b33b97b42b0f"
        },
        "date": 1795988056557,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4563,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6698,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f5fb8fc4db7a2ce81367e553dc80f41115bac7a1",
          "message": "fix(content): tag the psychic class with a role (#2686)\n\nThe class roles test fails on main: class:psychic, imported in the psychic\nclass change, names no role, and every official class must. Tag it\nspellcaster.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-30T07:29:45+10:00",
          "tree_id": "25addc00a205e592bd6c2b591bffd938f6496b56",
          "url": "https://github.com/DavidDudson/pioneer/commit/f5fb8fc4db7a2ce81367e553dc80f41115bac7a1"
        },
        "date": 1795988074888,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4563,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6698,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1806096dd523270195815c909902c8ad19207e8c",
          "message": "fix(grants): give a heritage the roll option of its ancestry (#2687)\n\nA ChoiceSet over heritages filters on item:ancestry:<slug> (Secondary\nAdaptation, Elf feats and others in five packs), but a heritage's roll\noptions held only its traits, so those choices offered nothing. The\ngenerator then left Secondary Adaptation's surki heritage open, and the\ngenerated Fighter of the gear test failed. A heritage now carries\nancestry:<slug> of the ancestry in its own pack.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-30T07:29:57+10:00",
          "tree_id": "c15d8886f2476618d972978acfc5d8dc42b4a9a5",
          "url": "https://github.com/DavidDudson/pioneer/commit/1806096dd523270195815c909902c8ad19207e8c"
        },
        "date": 1795988082189,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4563,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6698,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "aeadd7097a9f8294dfb87ebbf77335fdacdc1eb1",
          "message": "test(rules-ui): skills stories choose the Lores tab as a radio (#2689)\n\nThe skills panel's tab switch is an fr-segmented, a radiogroup of radios,\nso the Lores and No Lores stories no longer find a button named Lores.\nLook the radio up with findByRole.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-30T07:30:30+10:00",
          "tree_id": "08a49b13311e96eea4757250a8789f9c23fff563",
          "url": "https://github.com/DavidDudson/pioneer/commit/aeadd7097a9f8294dfb87ebbf77335fdacdc1eb1"
        },
        "date": 1795988185929,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4563,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6698,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "28d010d38f68d8ccebc7832623dfe1a42df41ff5",
          "message": "test(frontier): shell header story restores the panel it minimises (#2690)\n\nThe WithPanel story hides the panel, and ShellPanelState keeps that in\nlocalStorage, which every story of a run shares. The shell panel Default\nstory then read the panel as minimised and could not find its landmark.\nPress the toggle back at the end of the play function.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-11-30T07:30:38+10:00",
          "tree_id": "3421b737898db57ea7c9e8af7ff59b66dd04e2cb",
          "url": "https://github.com/DavidDudson/pioneer/commit/28d010d38f68d8ccebc7832623dfe1a42df41ff5"
        },
        "date": 1795988259655,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4563,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6698,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 224,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0f7f65bbb972924581213fb7ecade2222b2ae5c3",
          "message": "feat(campaign): key items filter through the chip bar (#2696)\n\n* feat(kernel): isEmpty operator and entityRef filter kind\n\nisEmpty takes no values and keeps rows with no value; an entityRef property\naccepts is, isNot, isAnyOf and isEmpty. applyFilters maps isEmpty to IS NULL.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* feat(frontier): isEmpty and entityRef in the filter bar\n\nAn is-empty chip takes no value: it is complete at once, ends at its\noperator and is written in a link as a lone !. An entityRef field picks its\nvalues like a set and offers is, is not, is any of and is empty.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* feat(campaign): filter a campaign's key items on the server\n\nThe key items endpoint takes a filters query on the holder, an entity\nreference: is, is not, is any of, or is empty for the party stash. Values\nmust be ids. The Drizzle repository maps the holder to holder_id through\napplyFilters; the in-memory one uses conditionHolds.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* feat(campaign): key items filter through the chip bar\n\nThe inventory's key items use fr-filter-bar, with the chips in the link (f).\nThe holder is a character of the party, and is empty is the party stash. The\nlist is asked for the filters, so a change refreshes it rather than replacing\nit. Drops the client-side holder picker and its messages.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n\n* fix(campaign): keep the key items bar while a filter loads\n\nA filter change reads another cache key, which dropped the panel to its\nloading state and unmounted the bar. The scoped query keeps what is shown\nwhile the key only narrows the same record. A holder in the link that is no\nid is left out rather than failing the list.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* style(campaign): separate the key item filter export\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(shared-web): keep a narrowed read only within its own record\n\nThe key kept by the first change would have shown another campaign's key\nitems while its own loaded. The placeholder now checks the read it replaces.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(campaign): stop two specs depending on timing and row order\n\nThe key item route spec compared rows in insertion order, which the\ndatabase does not promise. The scoped query spec waited on a settle that\nends before a held read does, or before the next read began.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Opus 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T19:49:23+10:00",
          "tree_id": "33846d3873cf8e05faf405a16cb35e75bfea2a8e",
          "url": "https://github.com/DavidDudson/pioneer/commit/0f7f65bbb972924581213fb7ecade2222b2ae5c3"
        },
        "date": 1796119048400,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4564,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6699,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2616e310111fcf5a718d850eab4ff8670bb127e7",
          "message": "fix(frontier): repair what Veil exposes (#2691)\n\n* fix(frontier): colour scales story renders its swatches\n\nStories are not scanned by Tailwind, so the h-touch and grid-cols-12\nclasses never existed and every swatch had no height. Style the rows\ninline.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): stack and grid no longer centre the text inside\n\nalign=\"center\" stayed on the host as the legacy HTML align attribute,\nwhich Chromium reads as text-align: center for everything inside, so a\ncard title sat centred over its description. Drop the attribute.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): tidy the align fix and its story\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T19:50:02+10:00",
          "tree_id": "01469139e9413f38629e6422ec4d3de6b8a7d8c4",
          "url": "https://github.com/DavidDudson/pioneer/commit/2616e310111fcf5a718d850eab4ff8670bb127e7"
        },
        "date": 1796119082157,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4564,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 207,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6699,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bfcdf900af5fd3839e349d64e904acb2c55d931a",
          "message": "feat(play): open the roll log from the roll toast (#2698)\n\nThe roll log already lives in a drawer. The toast now has a Roll log\nbutton that opens it, holds the toast up while hovered or focused, and\nputs the toast away once pressed. The sheet registers its log with a\nroot RollLogLauncher, so the button only shows while a log is on the\npage. fr-drawer keeps its scroll position across closing.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T20:11:47+10:00",
          "tree_id": "b93b1353ea9832aa1b92166c56aa2be8400ec70d",
          "url": "https://github.com/DavidDudson/pioneer/commit/bfcdf900af5fd3839e349d64e904acb2c55d931a"
        },
        "date": 1796121381767,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4566,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6701,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a20a98800e5c17d04cbc3ec13bddb8880f34dbc4",
          "message": "feat(frontier): desert and arctic themes (#2693)\n\nAdd two environment-family themes: desert (sand neutrals, terracotta accent)\nand arctic (icy neutrals, glacial cyan accent). Each is a parameter-only theme\nfile registered in THEMES, imported in frontier.css, allow-listed in the boot\nscript and named in frontier's en bundle. The theme menu now shows an\nEnvironments group.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T20:11:58+10:00",
          "tree_id": "545de7e85cda210228a397b480e77de299d4cb6d",
          "url": "https://github.com/DavidDudson/pioneer/commit/a20a98800e5c17d04cbc3ec13bddb8880f34dbc4"
        },
        "date": 1796121451836,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4566,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6702,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6fc618c947b833dabf6b9bd8d667cf4acdba42d2",
          "message": "feat(sheet): entry previews word granted and adjusted strikes (#2694)\n\n* feat(sheet): entry previews word granted and adjusted strikes\n\nA preview of an entry that grants a Strike or adjusts Strikes said \"not\nsummarised\". Both elements now give effect lines: the engine reads the\nfist or an own attack, and each AdjustStrike property (trait, material,\nproperty rune, reach, range increment), with predicate status. The\npreview words them under new en keys, with trait names from the registry.\n\nRefs #2662\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(rules-engine): keep summary test helpers private\n\nknip flagged four helpers the tests never import.\n\nRefs #2662\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T20:12:14+10:00",
          "tree_id": "5fd7773ee65dc18848a1dc72abeba1454219c813",
          "url": "https://github.com/DavidDudson/pioneer/commit/6fc618c947b833dabf6b9bd8d667cf4acdba42d2"
        },
        "date": 1796121502297,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4571,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6706,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 207,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "639463ce5acdfbee32116ae0494ca88db71cfbd2",
          "message": "feat(rules): derive hands-free and hp-percent from the character (#2714)\n\n* feat(rules): derive hands-free and hp-percent from the character\n\nThe hands a character's held items leave free set hands-free:<n> and option:hands-free:<n>, and the Hit Points left set option:hp-percent:<n>, so rules that read them resolve with no claim. The percent is set only when a rule reads it, from a derivation of the maximum without it. Their namespaces are known.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): keep hp-percent above 0 while Hit Points remain\n\nRounding down put a character with 1 of 200 Hit Points at 0%, the same as\none at 0. Also share one sources type between statistics and rules in play,\nand cover the hands-free fact on equippedRules and the percent clamps.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T20:13:25+10:00",
          "tree_id": "6118e8b3ab6146218c6ee296c4fc580dbb1c2a2e",
          "url": "https://github.com/DavidDudson/pioneer/commit/639463ce5acdfbee32116ae0494ca88db71cfbd2"
        },
        "date": 1796121717236,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4572,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6707,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a26190e5a27af2579dd3281f40dfb381b7814970",
          "message": "feat(importer): reimport defence rules, record the untranslatable (#2701)\n\n* feat(importer): reimport defence rules, record the untranslatable\n\nApply the translator's current Resistance, Weakness and Immunity coverage to every committed pack, which clears the\nbacklog gaps it already answers. Pin the cases the schemas cannot carry (mode remove, exception definitions,\ncondition-read values) with translator tests, and list them in rules-engine.md.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): target fire and both holy traits in reimported defences\n\nSwamp Gas Form's weakness named the literal subject \"type\" instead of fire, and Bracers of Devotion's neither-trait\nresistance covered unholy only, not holy and unholy.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T20:14:39+10:00",
          "tree_id": "bb33e6864f89d32d6614997af6e29e10dd900265",
          "url": "https://github.com/DavidDudson/pioneer/commit/a26190e5a27af2579dd3281f40dfb381b7814970"
        },
        "date": 1796122140944,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4574,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6710,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c8c3712e24ab9d11c5f36dd647704b345f71698d",
          "message": "feat(frontier): table pickers open in a modal (#2697)\n\n* feat(frontier): table pickers open in a modal\n\nfr-picker opens a table of two or more columns in an fr-modal of the new\nsize \"sheet\" (full screen on a phone), with the search box, sortable\nheader and rows inside; focus returns to the trigger on close. A single\ncolumn stays inline. `presentation` (auto, modal, inline) overrides. The\nAPI is otherwise unchanged, so every picker changes at once.\n\nADR-0093 amends ADR-0054; ui.md rule 2 gains the exception.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): showDialog tolerates a missing or refused showModal\n\nA detached fixture throws InvalidStateError and a spec that fakes the dialog\nmethods deletes the real ones, so a picker opening in a modal broke other\nspecs. Skip the modal in both cases instead of throwing.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): bound the modal picker grid and keep the spell filters usable\n\nThe modal grid host is now a shrinkable flex column and the sheet content\nmay shrink, so only the rows scroll and the virtualizer sees a bounded\nviewport. pio-table-picker takes presentation, and the prepared-spell slot,\nwhich has filters beside its picker, opens inline.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* chore: drop test artifacts committed by mistake\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T20:14:07+10:00",
          "tree_id": "5e497e8b2ba5581d6326cb72929d45a8d7207913",
          "url": "https://github.com/DavidDudson/pioneer/commit/c8c3712e24ab9d11c5f36dd647704b345f71698d"
        },
        "date": 1796122164327,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4574,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6709,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3937b4edb5b903a7835f91bb41acf6536005fe96",
          "message": "feat(importer): translate more GrantItem rule elements (#2709)\n\n* feat(importer): resolve GrantItem by name, derive build grants\n\nA GrantItem naming its item by name (Compendium.pf2e.equipment-srd.Item.Holy Water)\nresolved only when an entry kept that document's UUID, so grants of hand-authored\nentries stayed in the backlog. A name-form UUID now resolves to the one entry whose\nkind its Foundry pack makes and whose slug is the name's; the bestiary glossary and\nother packs with no kind map still never resolve by name.\n\nFoundry detaches a granted physical item by default. A background, class feature,\nfeat, heritage, ancestry or class is part of a build and is not taken apart while it\nis played, so its grant of an item stays derived unless it says it detaches. An effect\nor condition granting one is as before.\n\nRe-imported GrantItem into the committed packs: 26 entries gain their grants and 33\nGrantItem gaps leave the backlog (189 to 156).\n\nRefs #2553\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(grants): preselect a granted entry's choices from a pick\n\nA GrantItem's choices were read by nothing. They now fix the granted\nentry's own ChoiceSets, and a value may be { choice }, the pick of the\ngranting entry's ChoiceSet of that flag (Scholar's Assurance arrives with\nthe skill the Scholar picked); the grant waits until that pick is made.\n\nThe importer reads Foundry's preselectChoices of a pick\n({item|flags.system.rulesSelections.<flag>}) as { choice } when the entry\ndeclares the ChoiceSet, and keeps the grant in the backlog when not.\nRe-imported GrantItem: Scholar, Stargazer, Toymaker and 8 other entries\ngain their grants; 145 GrantItem gaps remain (189 at the start).\n\nRefs #2553\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(importer): tidy review findings on grant resolution\n\nName the granter-kind check, import ContentKind once, report every unknown\npick of a grant instead of the first, and cover each build granter and a\nsame-pack slug clash in tests. Drop the leftover tail of the content-model\nbullet.\n\nRefs #2553\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T20:15:10+10:00",
          "tree_id": "ed45a664fc56f0e99ec51b49ee3922f7cc6e3031",
          "url": "https://github.com/DavidDudson/pioneer/commit/3937b4edb5b903a7835f91bb41acf6536005fe96"
        },
        "date": 1796122480651,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4576,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6709,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d269d7869aebbfe46d91835d831cbc38bdc6a663",
          "message": "feat(sheet): gear resizes with CreatureSize resizeEquipment (#2706)\n\n* feat(sheet): worn and held gear shows the size an effect resizes it to\n\nSizeInPlay.resizeEquipment was computed and never read. gearSize gives the\nsize when an element resizes the gear with the character, and the inventory\nrows for worn and held items say \"Sized <size>\". Bulk counts against the\nwearer's size, so resized gear keeps its listed Bulk; damage and reach do\nnot follow item size.\n\nCloses #2659\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(sheet): act on review of the gear size note\n\nBind the carried test once in sheetInventory, shorten two doc comments,\nand add the resized inventory fixture, story and spec for the \"Sized\nLarge\" note.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T20:15:33+10:00",
          "tree_id": "91eecab4319dd82d21f22c11c7bca8cd886eecde",
          "url": "https://github.com/DavidDudson/pioneer/commit/d269d7869aebbfe46d91835d831cbc38bdc6a663"
        },
        "date": 1796122593722,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4576,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6712,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "21760b7235498d87ebe696e831dc2e781ad55099",
          "message": "fix(character): back out of a feat whose owned-item choice cannot be filled (#2703)\n\nThe Generation sweep failed on main: a level 5 Champion (seed 5) took the\nYaoguai ancestry feat Signature Weapon, whose ChoiceSet picks among weapons\nthe character owns. A build holds no items while it is generated (gear comes\nafter), so the choice had no candidates and stayed open.\n\nStrict search now treats such a slot with no acceptable candidate as a dead\nend, so the pick that opened it is taken back for another feat. The lenient\npass still leaves it open when no build avoids it.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T20:16:15+10:00",
          "tree_id": "72dc762f50246365ec9f4a9b0594c5d9a067872c",
          "url": "https://github.com/DavidDudson/pioneer/commit/21760b7235498d87ebe696e831dc2e781ad55099"
        },
        "date": 1796122646362,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4576,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6712,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "11c01e2ae393ff8b666b435dddbce387140916fc",
          "message": "feat(frontier): aquatic and sky themes (#2699)\n\n* feat(frontier): aquatic and sky themes\n\nAdd Tide (aquatic) and Cirrus (sky) to the environment family: a CSS file each,\na THEMES entry, a message key and a boot allow-list name. Contrast gate passes\nin both modes.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(web): theme menu specs list the environment themes\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T21:24:37+10:00",
          "tree_id": "c9e7b0f878a9aff8dbca0ff6bbe0e14f9fe3acaa",
          "url": "https://github.com/DavidDudson/pioneer/commit/11c01e2ae393ff8b666b435dddbce387140916fc"
        },
        "date": 1796124562764,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4576,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 224,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6713,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1dce8b8a65e5a34ff8c5e0dccec03d9a61efbb5c",
          "message": "feat(frontier): mountain and plains themes (#2700)\n\n* feat(frontier): mountain and plains themes\n\nMountain: slate neutrals with a pine accent. Plains: straw neutrals with a sky accent. Both in the environment family, registered in THEMES, the boot allow-list and frontier's en messages; the theme menu spec covers the Environments group.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): mountain accent takes a pine green hue\n\nHue 185 read as teal. 165 is pine green and stays clear of the success hue (145) by 20 degrees, and the comment says where the snow white comes from.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T22:05:53+10:00",
          "tree_id": "7bce8ac33e81eaed0e134633dd3d0df664f880e9",
          "url": "https://github.com/DavidDudson/pioneer/commit/1dce8b8a65e5a34ff8c5e0dccec03d9a61efbb5c"
        },
        "date": 1796127072358,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4577,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6713,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9ee259ace02386b7ac663e8ad6109aee78129df8",
          "message": "feat(sheet): breakdown names the AdjustModifier entries behind a line (#2705)\n\n* feat(rules-ui): name the entries that adjusted a line\n\nA breakdown line and an entry-preview effect that an AdjustModifier\nchanged now say which entries did, as en message keys, instead of the\nengine's adjustedBy going unread.\n\nRefs #2658\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules-ui): show adjusters only on lines that count\n\nReview fixes: a suppressed, inactive or failed line no longer claims an\nadjustment, the preview skips a malformed adjuster id instead of\nthrowing, and the entry names are read once per effect list. A spec\ncovers the adjusters the sheet derives from a real AdjustModifier.\n\nRefs #2658\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(rules-ui): split the modifier effect words\n\nKeeps the effect wording under the statement limit.\n\nRefs #2658\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(sheet): name adjusters of conditional lines and unregistered entries\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T22:11:18+10:00",
          "tree_id": "32248555a95490b64e1f8e4617977b14086eb3a5",
          "url": "https://github.com/DavidDudson/pioneer/commit/9ee259ace02386b7ac663e8ad6109aee78129df8"
        },
        "date": 1796127354705,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4578,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6715,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cf26255e865f7d57306a8e3bc39297deb63d360d",
          "message": "feat(importer): join actor-flag pools into ChoiceSet choices (#2710)\n\n* feat(importer): list ChoiceSets that read an actor flag\n\nA ChoiceSet whose choices are a flag path (flags.system.kineticist.elements,\nawakenedChoices.lesser) took its options from ActiveEffectLike elements on\nother items. Pioneer keeps no actor flags, so the importer now joins them:\nthe ChoiceSet lists every option its pack adds, each offered while the item\nthat adds it is on the character, and the filling elements are dropped as\npooled. A pick with a colon becomes a slug, as does each roll option of its\nnamespace that reads it (awakening:blasting-beams-line).\n\nReimport rage-of-elements and dark-archive-remastered: the kinetic gate\nelement picks and both awakened power picks now translate.\n\nRefs #2670\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): keep pooled ChoiceSets in the backlog as written\n\nAct on review of the pool join: a ChoiceSet that still does not\ntranslate keeps Foundry's own raw in the backlog (so its gap is not\ndropped by a reimport), a later ChoiceSet without a rollOption no longer\nerases the namespace, and the awakening rules already committed read the\nhyphenated picks. Adds guard and envelope wiring tests.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): harden choice pool grouping, predicate equality, source lookup\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): keep all pool namespaces and cap pools at the limit\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T22:11:27+10:00",
          "tree_id": "956342cc335adc140770002da58e48c1e83ece80",
          "url": "https://github.com/DavidDudson/pioneer/commit/cf26255e865f7d57306a8e3bc39297deb63d360d"
        },
        "date": 1796127388443,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4580,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6716,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "22435ccbe5082db37b5a278c7f13c1a5975bc067",
          "message": "feat(frontier): swamp and underground themes (#2704)\n\n* feat(frontier): swamp and underground environment themes\n\nAdd two environment-family themes as parameter-only files, register them in\nTHEMES, the en bundle and the boot allow-list, and update the theme menu and\napp specs for the Environments group. Swamp uses an olive neutral hue: a green\none drops fg-subtle on surface-sunken under 4.5:1 in light mode.\n\nRefs #2372\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(frontier): store restores swamp and underground themes\n\nAdd the CSS header pointer to check:theme that veil.css carries.\n\nRefs #2372\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T22:11:38+10:00",
          "tree_id": "c141bd60c188b1cdf443629c8b15073b64ba1a7c",
          "url": "https://github.com/DavidDudson/pioneer/commit/22435ccbe5082db37b5a278c7f13c1a5975bc067"
        },
        "date": 1796127595264,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4580,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6717,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "046b35062dc314556e6afb6140eab56e4b4e6808",
          "message": "test(web): tick Angular while the scoped query spec waits for a new record (#2716)\n\nThe spec set the open id to 'b' and waited for the query to show 'data of b',\nbut nothing ticked Angular while it waited. injectQuery reads the new id on a\nchange-detection tick, so under CI load the query kept showing 'data of a' for\nthe whole wait (CI on main failed with it). Tick inside the wait.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T22:11:50+10:00",
          "tree_id": "3036e9e4311a2d54129a5b9de9ccf1e9b2cdb2fc",
          "url": "https://github.com/DavidDudson/pioneer/commit/046b35062dc314556e6afb6140eab56e4b4e6808"
        },
        "date": 1796127786266,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4580,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6717,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "69386640456d31b11f5cce02d07b2f8d6c44564f",
          "message": "feat(frontier): Storybook renders every story per theme and mode (#2717)\n\n* feat(frontier): sweep contrast across every theme and mode\n\nStory tests render each story once, in frontier dark, so the other\neleven theme and mode pairs were only checked as token pairs. After a\nstory's own axe pass, switch <html> through every pair in THEMES and run\naxe's color-contrast rule alone: no second render or play run, and a new\ntheme joins with no test code. Stories that turn contrast off or skip\na11y are skipped.\n\nRefs #2383\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): run the contrast sweep after the addon's axe pass\n\nStorybook runs a list of afterEach hooks in reverse, so the sweep ran\nbefore the addon and a sweep failure hid the story's own result. List it\nfirst. Also skip stories that turn contrast off through a11y options,\nrestore absent theme attributes as absent, and cover the async path\n(failure message, restore after a pass and after axe throws).\n\nRefs #2383\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T22:14:05+10:00",
          "tree_id": "6b40f1f8adb36cb0560fa466019e2bcc6c041a9f",
          "url": "https://github.com/DavidDudson/pioneer/commit/69386640456d31b11f5cce02d07b2f8d6c44564f"
        },
        "date": 1796127906220,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4580,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 227,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6717,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "15926f18c976fa82861bedbeef4e9cdab6df1179",
          "message": "test(character): choose the Lores tab again until it holds in the skills spec (#2718)\n\n\"lists a custom Lore the character picked\" clicked the Lores tab once and then\nwaited 20s for the Sailing row, and failed twice in CI with no row (rankOf\nundefined). The panel is a fr-segmented whose view starts on Skills, so if the\nsheet renders the panel again after the click, the choice is lost and nothing\nchooses it again. Click inside the wait until the tab reads checked.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T22:32:11+10:00",
          "tree_id": "0c4b715827771a468ea14df8322b1528b80cea2c",
          "url": "https://github.com/DavidDudson/pioneer/commit/15926f18c976fa82861bedbeef4e9cdab6df1179"
        },
        "date": 1796128656819,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4580,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 224,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6717,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 225,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a74566393fb45c8bb19e909f3316cb808cbf6517",
          "message": "feat(importer): translate more speed, size, sense and TempHP rules (#2707)\n\n* feat(importer): translate more speed, fast healing, size and sense rule elements\n\nBaseSpeed reads the `<type>-speed` selector spelling, a forced speed\n(`force`) as an override, and drops its slug. FastHealing drops a blank\n`details` and an empty `deactivatedBy`. CreatureSize reads a reach written as\ntext, and a reach `upgrade` (at least that many feet) is a new reach mode the\nengine applies. A Sense reads its range from `value`. Foundry's\n`movement.speeds.<type>.value` and `item.system.badge.value` references\ntranslate to their Pioneer paths.\n\nRe-imported the packs for BaseSpeed, FastHealing, CreatureSize and Sense:\nbacklog drops BaseSpeed 33 to 11, FastHealing 13 to 7, CreatureSize 18 to 7,\nSense 4 to 3. TempHP, ActorTraits and BattleForm are unchanged: they need\n`events`, picks and brackets the schema does not hold (#817).\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(rules): TempHP events renew temporary Hit Points at turn start\n\nTempHP takes Foundry's `events`: `onCreate` (default true) gives its Hit\nPoints when the effect is added, `onTurnStart` gives them again at each turn\nstart. The engine reports what turn starts renew (`renewedTemporaryHitPoints`)\nand leaves an `onCreate: false` element out of what the effect gives on\ncreation. `startTurn` raises the character's temporary Hit Points to that,\nnever lowers them, with a turn event.\n\nRe-imported TempHP: backlog 39 to 27. What is left reads origin flags, ability\nmodifiers of another actor or picks.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): reviewer fixes for BaseSpeed docs and TempHP turn-start tests\n\nUpdate the withBaseSpeed and TempHPElement docs to match what the code does,\nand cover the equal-amount and dead-character cases of the turn-start TempHP\nrenewal.\n\nRefs #2557\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): keep TempHpEvents private to its module\n\nknip flagged the export as unused in CI.\n\nRefs #2557\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): add the BaseSpeed Change rules the first import cleared without\n\nTwelve entries lost their BaseSpeed backlog gap while their Change rule was\nnever appended, because the import appends by the rule's output key and the\nearlier run named only BaseSpeed. Restore the gaps and re-import with\nBaseSpeed and Change.\n\nRefs #2557\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T22:40:09+10:00",
          "tree_id": "47f88c7a8fa37957b8f4316cfb23ef1d00b20f50",
          "url": "https://github.com/DavidDudson/pioneer/commit/a74566393fb45c8bb19e909f3316cb808cbf6517"
        },
        "date": 1796129131528,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4578,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6715,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "611f9036f73a2222f71775cb5c788ea76fbb8d0f",
          "message": "feat(sheet): entry previews word roll effects (#2695)\n\n* feat(sheet): entry previews word roll effects\n\nNote, DamageDice, AdjustDegreeOfSuccess, RollTwice, DamageAlteration and\nCriticalSpecialization each give an effect line, worded in both modes of\nthe entry preview as en message keys.\n\nRefs #2660\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(sheet): keep weapon-gated specializations and word etched ones\n\nA critical specialization whose predicate needs the weapon is conditional\nin the preview rather than dropped, and an etched one says it is the\nweapon group's effect on the weapon it is etched onto.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(rules-ui): move size wording out of the entry effects view\n\nThe merge with main put the component over the line cap.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T22:40:37+10:00",
          "tree_id": "597a4ffc20e2ead07b3ed84029c6c9ba34302216",
          "url": "https://github.com/DavidDudson/pioneer/commit/611f9036f73a2222f71775cb5c788ea76fbb8d0f"
        },
        "date": 1796129135010,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4589,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6726,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2ca75e99f9955668336e6363957676f7417783e7",
          "message": "feat(frontier): forest and jungle environment themes (#2702)\n\nAdd forest (green-brown neutrals, moss accent) and jungle (higher-chroma\nteal-green neutrals, orchid accent) to the environment family. Light-mode\nneutral chroma stays faint so fg-subtle on surface-sunken keeps 4.5:1.\nThe shell and theme menu specs list the new themes.\n\nRefs #2369\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T22:40:22+10:00",
          "tree_id": "dc7254c9eb23145e2bbff47fd5a97c5793e92524",
          "url": "https://github.com/DavidDudson/pioneer/commit/2ca75e99f9955668336e6363957676f7417783e7"
        },
        "date": 1796129165310,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4582,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 229,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6719,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 227,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4b35563bb89c9a96c5090c2c5bc2d4e68e2a678c",
          "message": "feat(frontier): show the full text in a tooltip wherever text is truncated (#2719)\n\nfrFullTextTip measures overflow and shows the element's own text on hover, focus and touch tap (long press inside links), only while it is cut off. Wired into fr-text, fr-heading, fr-clamp, breadcrumbs and the avatar caption. A tools test fails when a frontier file truncates without it.\n\nCloses #1570\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-01T22:49:05+10:00",
          "tree_id": "48febb522eb8cc431e0ebc1a23c289d577205baf",
          "url": "https://github.com/DavidDudson/pioneer/commit/4b35563bb89c9a96c5090c2c5bc2d4e68e2a678c"
        },
        "date": 1796129643350,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4593,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6730,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9f8023953f4c6655c963ea3e42ae3ede5bb6d197",
          "message": "feat(importer): translate a pick that carries a granted feat (#2722)\n\n* feat(importer): translate a pick that carries a granted feat\n\nA ChoiceSet whose choices pair a skill with the feat a GrantItem reads\nbecomes a plain skill pick that sets a roll option, with the grant made\nonce per choice and switched on by that option. Answers the five\nbackground GrantItem gaps (myth-speakers, hells-destiny).\n\nRefs #2553\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(importer): tidy review findings on grant picks\n\nRename the local Pick, share slugOfChoice with the object-choice code, and\ntest the bail-out and own-predicate cases.\n\nRefs #2553\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): read only the picked field in a grant pick\n\nRefs #2553\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): stop exporting picked, nothing outside reads it now\n\nRefs #2553\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T07:02:06+10:00",
          "tree_id": "d2a6325eedc24293d5b2cb3cdd36c6b5266b3e29",
          "url": "https://github.com/DavidDudson/pioneer/commit/9f8023953f4c6655c963ea3e42ae3ede5bb6d197"
        },
        "date": 1796504763076,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4618,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6759,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "43a403cab4a5f2ef68c0c7d21e3493923ef94320",
          "message": "feat(importer): translate more ItemAlteration properties (#2736)\n\n* feat(importer): translate more ItemAlteration properties\n\nTranslate rune grades (runes-potency, runes-striking, runes-resilient), area-size,\ncolon tags and added multi-block descriptions. Drop an unconditional rename of the\nitem to its own lang key as restated. Document the properties left for the backlog.\n\nRefs #1188\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): reimport ItemAlteration rules\n\nApply the ItemAlteration translations to the committed packs. gm-core, rage-of-elements\nand war-of-immortals keep their backlog: their entries hold a ChoiceSet whose flag the\nimport reads differently (ADR-0075).\n\nRefs #1188\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(importer): tighten ItemAlteration translation after review\n\nKeep a description alteration with an embed-only block for the backlog so no\ntext is lost, name the restated-rename constants, and cover the drop guard,\nmixed blocks and ItemTag with tests.\n\nRefs #1188\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T07:01:11+10:00",
          "tree_id": "d024fe0b708c6efe34ea54efc865a39b357c278a",
          "url": "https://github.com/DavidDudson/pioneer/commit/43a403cab4a5f2ef68c0c7d21e3493923ef94320"
        },
        "date": 1796504764970,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4617,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6758,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b9ad3b5389b19322f4ee23e4ffa2f86c521a29d8",
          "message": "refactor(rules): delete the table-schema subclasses (#2721)\n\n* refactor(rules): delete the table-schema subclasses\n\nPickers build columns from property lists with tableFromProperties, and\none sorting engine (kind comparers via propertyOrder) orders their rows.\nAdds Count and OrderedLines property kinds with cells.\n\nCloses #2332\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(shop): provide the rules property kinds to the shop order pickers\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T07:01:27+10:00",
          "tree_id": "593aea330c42fcad21dee5b7a24cd21aa51272a9",
          "url": "https://github.com/DavidDudson/pioneer/commit/b9ad3b5389b19322f4ee23e4ffa2f86c521a29d8"
        },
        "date": 1796504774831,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4617,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6758,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bdfce3419c6de0af82f77dfa1b5c0144f1dba952",
          "message": "feat(campaign): campaign list as a property table (#2730)\n\n* feat(campaign): campaign list as a property table\n\nThe list is an fr-table built from CAMPAIGN_PROPERTIES, with a name search and a filter bar over CAMPAIGN_FILTER_PROPERTIES. Chips and words live in the address; the server filters and pages.\n\nRefs 2608\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(campaign): act on review of the campaign list table\n\nField labels follow the language, the count waits for the filters on screen, the first request carries a link's filters, and the cell and address state have specs.\n\nRefs 2608\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(campaign): drop refused chips, keep page on unrelated changes\n\nA chip the server would refuse is left out of the request, and the same conditions again keep the page the user is on.\n\nRefs 2608\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T07:02:28+10:00",
          "tree_id": "bc4fa9c44334bea3e32f2cfddd1801b2c040892d",
          "url": "https://github.com/DavidDudson/pioneer/commit/bdfce3419c6de0af82f77dfa1b5c0144f1dba952"
        },
        "date": 1796504807308,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4618,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6759,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1d78bddf92899b7b2a319d705213aa874a8b6394",
          "message": "feat(frontier): card mode below md (#2735)\n\n* feat(frontier): card mode below md\n\nBelow the table's own md container size, fr-table lays its rows out as\ncards: the first visible column is the title, the next three are\ndescription-list terms drawn with the same cells, and the rest sit in a\ndisclosure. Cards follow the same ordered visible list as the grid, so\nthere is no sideways scroll on a phone.\n\nThe width is measured on the table itself with a ResizeObserver (never\nthe viewport), and an unmeasured table stays a grid. Component specs run\nat 1280px wide so a table renders as a grid unless a spec narrows it.\n\nRefs #2356\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(frontier): cover card mode resize, states and term values\n\nAct on review: card mode reacts to a width change and releases its\nobserver on destroy, shows skeleton, empty and failed states with their\noutputs, and pairs each term with its value.\n\nRefs #2356\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T07:02:45+10:00",
          "tree_id": "0c1c75603761a3a272f2c20f56c0874c75819e06",
          "url": "https://github.com/DavidDudson/pioneer/commit/1d78bddf92899b7b2a319d705213aa874a8b6394"
        },
        "date": 1796504873901,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4623,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6764,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4b507cb20814acc8d6e947d82e8ad74ef2423234",
          "message": "feat(rules): HitEffect rule element applies a condition on a hit (#2727)\n\n* feat(rules): HitEffect rule element applies a condition on a hit\n\nAdds the HitEffect element (G1): a condition, content effect, Speed or attack\npenalty, no Step or difficult terrain on the target after a hit, with an\noptional trigger, duration and save. The engine reads it into the Strike's\nhitEffects; like CriticalEffect it only shows the effect, it applies nothing.\n\nRefs #2525\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): tighten HitEffect attack and speed penalties\n\nAttack penalty must be negative, the Speed penalty field is named feet, and\nthe docs say the Strike does not show hit effects yet.\n\nRefs #2525\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): HitEffect difficult terrain is the first square entered\n\nArboreal Sapling's support benefit makes the first square the target moves\ninto after the damage difficult terrain, not its occupied space.\n\nRefs #2525\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T07:04:03+10:00",
          "tree_id": "9489d7ae7836ad2a71c42e6172ca2f8584370915",
          "url": "https://github.com/DavidDudson/pioneer/commit/4b507cb20814acc8d6e947d82e8ad74ef2423234"
        },
        "date": 1796504897654,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4623,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6764,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "af6b3f1a31e422f20d64afa2b71d301355138804",
          "message": "feat(importer): translate roll elements spent by the roll (#2724)\n\n* feat(importer): translate roll elements spent by the roll\n\nRollTwice, SubstituteRoll and AdjustDegreeOfSuccess carry Foundry's removeAfterRoll (true or if-enabled) as endsAfterRoll, the plural check types saves/skills as save/skill, and SubstituteRoll's required; its label and effectType are dropped. Shapes that read a pick, lack a slug or use outcome stay in the backlog.\n\nRefs #2558\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): keep non-default roll element fields in the backlog\n\nOnly a fortune effectType and required: false are dropped from a SubstituteRoll, and type is renamed to checkType on AdjustDegreeOfSuccess alone.\n\nRefs #2558\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T07:03:06+10:00",
          "tree_id": "97efc7407374a428037dd91bb6986ceb25f8077c",
          "url": "https://github.com/DavidDudson/pioneer/commit/af6b3f1a31e422f20d64afa2b71d301355138804"
        },
        "date": 1796504921449,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4623,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6764,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "29082f959a6fbb9989c03043ec50af2908803f3d",
          "message": "refactor(frontier): retire pio-facet-filter and per-page facet codecs (#2732)\n\n* refactor(frontier): retire pio-facet-filter and the per-page facet codecs\n\nThe shop, the slot pickers and the filters playground now filter through\nthe chip bar (pio-facet-bar over fr-filter-bar), which maps a facet filter\nstate to chips and back. The whole bar is one f param in the link, written\nby FilterCodec; the f.<facet> params and filterFromQuery/filterToQuery are\ngone. The facet filter's rows, messages and tests go with it.\n\nCloses #2349\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): apply review nits on the facet bar migration\n\nRename the spell filter's message keys off the retired facetFilter name,\nreuse QueryParams in the facet state test helper, and record in ADR-0068\nthat the shop and slot pickers reuse the f and f.<slot> params.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(frontier): drop the deleted filter-query.ts from the content model\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): keep chip edits and bulk steps, update picker specs\n\nThe facet bar kept only the filter state, so a one-value \"is any of\" chip\nfell back to \"is\" and chips re-sorted by facet after each change. It now\nkeeps the edited conditions while the state still matches them. A range\nfacet with a scale passes its step to the bar so Light Bulk can be typed.\nThe picker specs use the single f.<slot> param.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T07:05:06+10:00",
          "tree_id": "d8397505d7e897187bfa7f10635524e50d104e29",
          "url": "https://github.com/DavidDudson/pioneer/commit/29082f959a6fbb9989c03043ec50af2908803f3d"
        },
        "date": 1796505059625,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4621,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6762,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "25fca11304efff0f5cac4471db5483a4bd8a404e",
          "message": "feat(frontier): density and presets in view options (#2733)\n\n* feat(frontier): density and presets in view options\n\nThe view options panel gains a Density switch and column presets. A preset\nis a name and the ordered column ids, saved on the account with the stored\nview and applied in one press. Neither reaches the URL. The characters list\nuses both; its table drops its own density switch.\n\nRefs #2354\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on review of view options presets\n\nUse one preset type, drop the unused stored density and dead table binding,\nstop re-pressing the active preset, and keep Save off for an empty or\nover-long name and a full list.\n\nRefs #2354\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): count every stored preset and allow replacing at the limit\n\nA preset with no column in this table stays listed, so it counts toward the\nlimit and can be removed. Saving under an existing name is allowed when the\nlist is full.\n\nRefs #2354\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T07:05:42+10:00",
          "tree_id": "b97b3d6477a72d10f0472852ec2af27dc8ba3b34",
          "url": "https://github.com/DavidDudson/pioneer/commit/25fca11304efff0f5cac4471db5483a4bd8a404e"
        },
        "date": 1796505142706,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4626,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6767,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 231,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3b8d62dfa54675d1e8e95e125c167657db6cda44",
          "message": "feat(frontier): show saved views as tabs (#2738)\n\n* feat(frontier): show saved views as tabs\n\nA saved view is a name with the columns, sort and filters, kept through the\npreferences API. fr-view-tabs lists them as fr-tab-list tabs; each tab links to\nthe page with the view's c, s and f, so its address is the shared link. fr-tab\nand fr-link take queryParams and selected for tabs that differ only in query.\nThe characters list saves, switches and removes views.\n\nRefs #2355\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(frontier): tighten saved views after review\n\nShare the saved-name limits between view tabs and view options so views\nand presets count toward one limit, pass the saved names from the\ncharacter list, and read a stored view tolerantly so a rollback keeps\nevery saved preference. Link says it was followed only on a plain click,\nand following a view on the default columns keeps the columns of other\nkinds. Move the saved-view specs and helpers to their own files and add\ncases for the new behaviour.\n\nRefs #2355\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T07:36:44+10:00",
          "tree_id": "598ace5058324959f8b1ffecbc485e58f9d9c998",
          "url": "https://github.com/DavidDudson/pioneer/commit/3b8d62dfa54675d1e8e95e125c167657db6cda44"
        },
        "date": 1796506887522,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4633,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6773,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 210,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "609fc22bfb96b7af208f520017da3db43f01a678",
          "message": "feat(sheet): drop Defences and Senses from the Encounter tab (#2754)\n\n* feat(sheet): drop Defences and Senses from the Encounter tab\n\nThe header row shows both now: the Armor Class block has the defence icons\nand the senses block lists the senses. The Encounter tab opens on Strikes.\n\nCloses #1527\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(sheet): senses spec asserts only what the header shows\n\nThe form-senses spec claimed a battle form gives the sense but could not\ntell it from the character's own, so it now says what it proves.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T08:02:10+10:00",
          "tree_id": "8fb099609f7491c26f58dd1e2990529368a2248b",
          "url": "https://github.com/DavidDudson/pioneer/commit/609fc22bfb96b7af208f520017da3db43f01a678"
        },
        "date": 1796509422653,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4637,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6778,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "452a3fee769270f6c7c2ec46cb05c9c4a705de08",
          "message": "fix(frontier): fr-text truncate cuts off inline text (#2756)\n\nThe truncate class on an inline span does nothing, so fr-text truncate never\ntruncated outside a flex row and the full-text tip never appeared. Make it an\ninline-block capped at its container.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T08:02:16+10:00",
          "tree_id": "223135eead50885ab234d1604fbc1d895c09b86f",
          "url": "https://github.com/DavidDudson/pioneer/commit/452a3fee769270f6c7c2ec46cb05c9c4a705de08"
        },
        "date": 1796509426504,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4637,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6778,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9e47f9f0975cafb36e37176083e4b94a54a83d65",
          "message": "fix(frontier): drop unused exports knip flags (#2745)\n\nCampaignFieldMessage, CARD_TERMS and CARD_BELOW_REM are only used in their own\nfiles, so knip fails lint:workspace on main.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T08:02:31+10:00",
          "tree_id": "5e470329ed5662ef0ab5901fa2e7a6bf000f96b0",
          "url": "https://github.com/DavidDudson/pioneer/commit/9e47f9f0975cafb36e37176083e4b94a54a83d65"
        },
        "date": 1796509739440,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4637,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6778,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1d645210c54229d4d7d85a0ebd27e894429b4ca5",
          "message": "test: give the fake ResizeObservers an unobserve (#2747)\n\nfr-full-text-tip calls observer.unobserve, which the fakes in the sheet breakdown,\napp and table cards specs lacked, so fixture cleanup threw.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T08:02:41+10:00",
          "tree_id": "c051a0b4cae782613cfc0b050932280d41b42333",
          "url": "https://github.com/DavidDudson/pioneer/commit/1d645210c54229d4d7d85a0ebd27e894429b4ca5"
        },
        "date": 1796509937895,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4637,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6778,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "26f3914a4027732028b1956f1e4b29e6faf348d0",
          "message": "test(frontier): drawer's fake ResizeObserver drives every observer (#2746)\n\nThe fake kept only the last observer built, so once fr-full-text-tip and the table\ncard mode began observing their own sizes, resizeTo() drove the wrong one and the\ndrawer never swapped from dialog to aside. It also lacked unobserve().\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T08:02:51+10:00",
          "tree_id": "78561670248df04d437f18d4aebaf22c3a1516df",
          "url": "https://github.com/DavidDudson/pioneer/commit/26f3914a4027732028b1956f1e4b29e6faf348d0"
        },
        "date": 1796509990740,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4637,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6778,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b68ed61ec160d3581fdf0fe17ff6b0f4dc7aeb8d",
          "message": "feat(sheet): show the companion's support benefit and maneuver (#2748)\n\nThe companion card shows a Support Benefit and an advanced maneuver when\nthe content holds them, and the companion's controls offer Support, one\naction from an active companion that was not commanded. The content holds\nneither yet, so the text is absent and the button hidden until the\nsupport benefit and maneuver rules land.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T08:03:12+10:00",
          "tree_id": "e5c1671c4d8170231a92bacb3a4582f697fc550c",
          "url": "https://github.com/DavidDudson/pioneer/commit/b68ed61ec160d3581fdf0fe17ff6b0f4dc7aeb8d"
        },
        "date": 1796510254219,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4650,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6791,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a0c5645d391154fb9c7182932db749ee5ab086f3",
          "message": "chore(perf): raise the /characters total size budget to 4.8 MB (#2762)\n\n/characters transfers 4,744,009 bytes against 4,700,000. Raised for now;\nissue 2761 tracks bringing it back down.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T08:03:47+10:00",
          "tree_id": "bf613abdd57c07a4a94acc7ec24203710a5b08ee",
          "url": "https://github.com/DavidDudson/pioneer/commit/a0c5645d391154fb9c7182932db749ee5ab086f3"
        },
        "date": 1796510261466,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4650,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6791,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "32b7e17355e52f513cfa51d8755c08f8e10b1e32",
          "message": "test(play): rules playground filter spec follows the f link text (#2749)\n\nThe filters tool moved to the single f link text and a facet bar with its own\ntext input; the spec still used f.level=.. links and found the wrong input.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T08:04:11+10:00",
          "tree_id": "18653a9d6ee0c4f94226e674d668c2d39232a5e1",
          "url": "https://github.com/DavidDudson/pioneer/commit/32b7e17355e52f513cfa51d8755c08f8e10b1e32"
        },
        "date": 1796510462409,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4650,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6791,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "746b44b4035ee1c4f13cb70b52ad3a44abb98f1e",
          "message": "feat(importer): translate more state-gated CriticalSpecialization rules (#2737)\n\n* feat(importer): read {item|id} and includeHandwraps in picks\n\nA weapon's rule that names its own weapon as item:id:{item|id} is etched onto it as item:id:{item|_id} already is,\nand an owned-items ChoiceSet that asks for includeHandwraps is the same weapon query. Adds engine fixtures where a\nspecialization shows only while an actor or target state holds (off-guard, hunted prey, deity-favored, class, noble house).\n\nRefs #1707\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): reimport CriticalSpecialization and ChoiceSet rules\n\nCriticalSpecialization gaps 19 -> 15 and ChoiceSet gaps 369 -> 332 across the committed backlogs.\n\nRefs #1707\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(rules): prove weapon side of state-gated specializations\n\nRefs #1707\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): keep ikon pickers and Bestial Manifestation in the backlog\n\nThe ikon pickers require parent:tag facts a feat never supplies, so they\noffered no option. Bestial Manifestation etches onto a granted claw that has\nno inventory identity, so its specialization never attached. The Aristocratic\nArms fixture now uses the shipped Narikopolus predicate.\n\nRefs #1707\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): keep {item|id} etching out of the translator\n\nA feat that grants a Strike writes its own id as {item|id}, and the granted\nStrike has no inventory identity, so an etched rule never attaches. Only the\n{item|_id} a weapon or rune writes is etched. Screaming Pinion returns to the\nbacklog. The Narikopolus fixture now wields a bow.\n\nRefs #1707\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T08:04:24+10:00",
          "tree_id": "9b9b6a69fe39ba259a1c8c021d04c493b8164ffd",
          "url": "https://github.com/DavidDudson/pioneer/commit/746b44b4035ee1c4f13cb70b52ad3a44abb98f1e"
        },
        "date": 1796510715228,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4652,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 227,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6792,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 210,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4fcbb774f3f2b608d24e31ed8133ee4533c07203",
          "message": "test(rules-ui): facet bar story asserts the button the narrow bar shows (#2750)\n\nThe Add filter button only shows from lg up; the story canvas renders the phone\nform with a single Filters (0) button.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T08:04:56+10:00",
          "tree_id": "757f66cb0c83fe1a0742373282ac71c465256ce7",
          "url": "https://github.com/DavidDudson/pioneer/commit/4fcbb774f3f2b608d24e31ed8133ee4533c07203"
        },
        "date": 1796510808308,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4652,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6792,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "498b20ad8b50c15b583611b9788ed5176e112fc9",
          "message": "refactor(sheet): act on mob-review findings for the companion stack (#2770)\n\n- Translate card labels through injectTranslate so they follow a locale switch.\n- Name the companion in each card's controls so a screen reader can tell them apart.\n- Disable rolls on a dead or away companion.\n- Share one action predicate, one cost, one action lookup and one modifier formatter between Command and Support.\n- Show the Senses row only when there are senses; leave out the damage type word when there is none.\n- Cover the phase, busy, away and damage-bonus branches in specs.\n- Move drifted doc comments and restore the unrelated en.json reformatting.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T08:05:45+10:00",
          "tree_id": "6fb989a0ee810ce35df4205ab12fd56d9b48d67d",
          "url": "https://github.com/DavidDudson/pioneer/commit/498b20ad8b50c15b583611b9788ed5176e112fc9"
        },
        "date": 1796510892502,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4664,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6806,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fb1802739d00edba0c00440875a56a3fe8bbccb8",
          "message": "feat(sheet): show master abilities on the master's sheet (#2768)\n\nMaster abilities now show in the familiar section only while the familiar is active, labelled with the familiar they\ncome from, and open to their rules text. They disappear when the familiar is absent, absorbed or dead.\n\nCloses #2064\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T08:05:41+10:00",
          "tree_id": "bd374abc4c51add02ec6c3c57fc0784ad8aaae7b",
          "url": "https://github.com/DavidDudson/pioneer/commit/fb1802739d00edba0c00440875a56a3fe8bbccb8"
        },
        "date": 1796511014537,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4664,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 230,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6806,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 234,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "049ea0aa4ecabcd86804c5c31993a72d9aac084b",
          "message": "feat(importer): translate EphemeralEffect conditions into roll options (#2734)\n\n* feat(importer): translate EphemeralEffect conditions into roll options\n\nAn EphemeralEffect that gives the target a condition while a roll resolves\n(off-guard on a strike) imports as a RollOption `target:condition:<slug>` in\nthe roll's domain, keeping its predicate. Selectors of one attack roll, or a\nstrike and spell attack with their damage, share a domain. Effect items,\nactions, effects on the origin and selectors of several weapons stay in the\nbacklog: they need another creature's state.\n\nRe-imported with --apply-rules EphemeralEffect,RollOption: 16 entries gain the\noption; backlog EphemeralEffect gaps drop accordingly.\n\nRefs #2554\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): reviewer fixes for EphemeralEffect roll options\n\nSlug the condition name with asciiNameSlug, document the conversion on\nwithRollOption, state the damage selectors fold into the attack domain, and\ncover the rejected and multi-word cases.\n\nRefs #2554\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(sheet): expect the Companion region on the Encounter tab\n\nThe companion section renders concealed like the familiar one, so the\nregion list has it. The spec predated it.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T09:07:25+10:00",
          "tree_id": "1f316977d9217743732e2568326075f7c31e9076",
          "url": "https://github.com/DavidDudson/pioneer/commit/049ea0aa4ecabcd86804c5c31993a72d9aac084b"
        },
        "date": 1796512365725,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4665,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 224,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6807,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "82bacec1a3bcd55175328e75b4f0ba1d70d18ff9",
          "message": "feat(importer): translate more Strike, AdjustStrike and AdjustModifier (#2720)\n\n* feat(importer): translate more Strike, AdjustStrike and AdjustModifier rules\n\nStrike: a range with only a max is its range, a repeated trait is kept once,\nreplaceAll false is dropped and an attack with no slug, base type or label is\nnamed by its item, as Foundry does. AdjustStrike: weapon-traits is traits.\nAdjustModifier: relabel only renames a line, so it is dropped.\n\nReimported 44 packs: Strike gaps 55 to 47, AdjustStrike 86 to 64, AdjustModifier\n79 to 68. The rest read a pick or the item's id, carry NPC numbers or formulas,\nreplaceAll true, requiresEquipped or a typed filter, which Pioneer has no field for.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): keep max-only ranges and improvised Strikes in backlog\n\nA max range is not a range increment, so a Strike with only a max (or both) stays\nuntranslated until Pioneer models a maximum. A Strike tagged improvised keeps its\ntag, so it stays too. Reimported: Strike gaps 55 to 52, AdjustStrike 86 to 64,\nAdjustModifier 79 to 68.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): keep adjustments the engine cannot apply in the backlog\n\nAn AdjustModifier that reads a per-line bonus or penalty option, or names a\nworn armour bonus by slug, and an AdjustStrike whose activation predicate reads\nthe weapon or the target, are never true when Pioneer checks them. weapon-traits\nadjustments never reach the Strikes a rule grants. All stay untranslated until\nthe engine supports them. Reimported: AdjustStrike 86 to 79, AdjustModifier 79\nto 72, Strike 55 to 52.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): give Gale Blossom Strike the unarmed trait\n\nFoundry lists nonlethal twice and omits unarmed; the effect text names unarmed.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T09:20:13+10:00",
          "tree_id": "27f075edb5d5133f492bc1f059cc6222339aee7e",
          "url": "https://github.com/DavidDudson/pioneer/commit/82bacec1a3bcd55175328e75b4f0ba1d70d18ff9"
        },
        "date": 1796513074947,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4665,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6807,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c6ea9f59467e0e9b7677ce23fba216ba4b2ecc5a",
          "message": "feat(importer): translate Aura level and effect predicates (#2728)\n\n* feat(importer): translate Aura level and effect predicates\n\nAn Aura reads its `level` (the level its effects take) and each effect a\npredicate. Re-imported Aura across the packs: 128 Aura backlog rules drop to\n60. What is left reads actor flags for its radius, effect alterations or an\nunresolved effect.\n\nRefs #2552\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): type an Aura level as a content level\n\nReviewer fixes: level spans the item range, and the doc and test comment say\nwhat they do.\n\nRefs #2552\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T09:20:44+10:00",
          "tree_id": "a384fc0d29c0545f4578789eebe43d65f23955f5",
          "url": "https://github.com/DavidDudson/pioneer/commit/c6ea9f59467e0e9b7677ce23fba216ba4b2ecc5a"
        },
        "date": 1796513147504,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4665,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6809,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "163119790d287a59635aa4b8c4cefc4ff395ddf4",
          "message": "feat(rules): roll options for companion reach, tier and mounted (#2726)\n\n* feat(rules): roll options for companion reach, tier and mounted\n\nAdds target:in-companion-reach, target:threatened-by-companion and self:companion:mounted (situational), and self:companion:animal-companion:tier:<tier>, set from the master's feats through a new companionTiers grant input.\n\nRefs 2526\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): set companion tier options from picked feats\n\nReview fixes: slot reads derive companionTiers from the picks, tier options sort, doc comments and test titles tightened.\n\nRefs 2526\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T09:21:18+10:00",
          "tree_id": "c6da3feaa2e9376f16f32d259bc7e17219d15f21",
          "url": "https://github.com/DavidDudson/pioneer/commit/163119790d287a59635aa4b8c4cefc4ff395ddf4"
        },
        "date": 1796513183822,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4665,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6808,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f48d6aa76969675f2e51242724aaa274dc0a77d0",
          "message": "perf(web): restore the /characters page budget to 4.7 MB (#2773)\n\n/characters now transfers 4,665 KB on main, under the original 4,700,000\nbyte limit that was raised to 4.8 MB while the growth was looked at.\n\nCloses #2761\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T17:04:01+10:00",
          "tree_id": "a47bf8c1188b5929dc10b755e5e46a3da84e080e",
          "url": "https://github.com/DavidDudson/pioneer/commit/f48d6aa76969675f2e51242724aaa274dc0a77d0"
        },
        "date": 1796540944344,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4665,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6808,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3c98a8eba8b50e7cddfce291089ec31ce6904673",
          "message": "feat(content): Pioneer Extra Rules book for No Dedication Lock (#2810)\n\n* feat(content): Pioneer Extra Rules book for No Dedication Lock\n\nNo Dedication Lock is not printed in any Paizo book, so it cited\nplayer-core with no page. Register a Pioneer-published book for the\nrules Pioneer adds itself and cite it from the variant rule.\n\nCloses #1260\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(content): allow the Pioneer book without an AoN page\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(content): note Stonewall immunity is not modelled (#2811)\n\nImmunity works by damage type, not by one triggering effect, so\neffect:effect-stonewall only applies Petrified. Record that in the\neffect text like the other polymorph effects do.\n\nCloses #1510\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T17:05:55+10:00",
          "tree_id": "b07732665d237e7c9a68f906bf52ae68ad810046",
          "url": "https://github.com/DavidDudson/pioneer/commit/3c98a8eba8b50e7cddfce291089ec31ce6904673"
        },
        "date": 1796541053094,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4665,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6809,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8f48169b6dd086712fb6a78b485e99184ea56fb7",
          "message": "feat(frontier): fr-tab-panel builds its body lazily (#2779)\n\n* feat(frontier): fr-tab-panel builds its body lazily\n\nA panel with an frTabBody template is built the first time its tab is\nchosen and kept after, like frSectionBody, so a tab set loads nothing\nuntil the user opens a tab. Panels without a template are unchanged.\n\nRefs #2771\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(frontier): act on review of lazy tab panel\n\nRename the shadowing alias, trim the duplicate directive doc, update the\nfr-tabs doc to frTabBody, and cover the no-template panel in the spec.\n\nRefs #2771\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T17:06:22+10:00",
          "tree_id": "10801a43c85ed7539832433225ed2994e26f84b2",
          "url": "https://github.com/DavidDudson/pioneer/commit/8f48169b6dd086712fb6a78b485e99184ea56fb7"
        },
        "date": 1796541325054,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4665,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1267,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6808,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cbaa764e2208bb834ffb52e08e84d4e5e709b62f",
          "message": "fix(character): keep slot-reads under the dependency cap (#2776)\n\n* fix(character): keep slot-reads under the dependency cap\n\nThe companion tier work added an engine import to slot-reads.ts and took\nit to 21 dependencies, failing the max-dependencies lint on main. Read the\ntiers through companionTiersOfPicks in feat-content, which already sits in\nthe import list.\n\nRefs 1881\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(character): type companionTiersOfPicks by the picks map\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T17:06:36+10:00",
          "tree_id": "ccb139e5ed812f17f186d98e6ffdbcbdf0e0206a",
          "url": "https://github.com/DavidDudson/pioneer/commit/cbaa764e2208bb834ffb52e08e84d4e5e709b62f"
        },
        "date": 1796541377369,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4665,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6808,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 224,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a8f83bdb003b5db708cf79aef35b41ad8f081271",
          "message": "feat(content): add the legacy school, metamagic and half-ancestry traits (#2804)\n\n* feat(content): add the legacy-only traits chaotic, evil, good, lawful, open\n\nLegacy and a few remaster NPC entries use these traits, but the vocabulary\nhad no entries for them, so the import reported them as outside it. Add\nthem as OGL entries cited to the Core Rulebook. The pre-remaster pin has no\ndescription for them, so the catalog test lists them as without one.\n\nRefs #1874\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): register the legacy traits in the core-rules catalog\n\nThe trait file was committed but not imported by core-rules-packs, so\nthe importer and the catalog did not see the new traits.\n\nRefs #1874\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): add the legacy school, metamagic and half-ancestry traits\n\nA dry run of the Core Rulebook at the 5.8.3 pin also meets the spell\nschools, metamagic, half-elf and half-orc, none of them in the\nvocabulary. Add them as OGL entries beside the alignment traits.\n\nRefs #1874\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T17:07:55+10:00",
          "tree_id": "9017dc7b9939b832d8fa00c32d6d385e91f86414",
          "url": "https://github.com/DavidDudson/pioneer/commit/a8f83bdb003b5db708cf79aef35b41ad8f081271"
        },
        "date": 1796541407981,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4666,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6809,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9f29fe1f1f51570981cd2ea2d3e2cf157e56e0f7",
          "message": "feat(content): link six more remaster entries to the legacy ones they replace (#2805)\n\n* feat(content): add the legacy-only traits chaotic, evil, good, lawful, open\n\nLegacy and a few remaster NPC entries use these traits, but the vocabulary\nhad no entries for them, so the import reported them as outside it. Add\nthem as OGL entries cited to the Core Rulebook. The pre-remaster pin has no\ndescription for them, so the catalog test lists them as without one.\n\nRefs #1874\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): register the legacy traits in the core-rules catalog\n\nThe trait file was committed but not imported by core-rules-packs, so\nthe importer and the catalog did not see the new traits.\n\nRefs #1874\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): add the legacy school, metamagic and half-ancestry traits\n\nA dry run of the Core Rulebook at the 5.8.3 pin also meets the spell\nschools, metamagic, half-elf and half-orc, none of them in the\nvocabulary. Add them as OGL entries beside the alignment traits.\n\nRefs #1874\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): link six more remaster entries to the legacy ones they replace\n\nRe-running content-supersedes after the latest imports finds six pairs\nwhere both entries are now in the packs (ammunition and one spell).\n\nRefs #1875\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T17:08:14+10:00",
          "tree_id": "ca86ba65b102e5a162864be751e9f60f7c4bde3b",
          "url": "https://github.com/DavidDudson/pioneer/commit/9f29fe1f1f51570981cd2ea2d3e2cf157e56e0f7"
        },
        "date": 1796541535758,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4666,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6810,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6ef24f4325ab57bf7db426ee570f6d2d9ef57a39",
          "message": "feat(interop): detect Automatic Bonus Progression in a Pathbuilder import (#2777)\n\n* feat(interop): detect Automatic Bonus Progression in a Pathbuilder import\n\nA Pathbuilder export whose mods list a \"Potency Bonus\" now turns on the\nAutomatic Bonus Progression variant for the imported character. The\nimport stores no modifier for those bonuses, so the variant supplies\nthem once, by level.\n\nCloses #2229\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(interop): act on mob-review for ABP import detection\n\nName the detector's boolean for what it asks, trim its comment, match the\nmod type whatever its case, and cover the import wiring end to end.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(api): update Pathbuilder golden totals for imported ABP\n\nThe import now enables Automatic Bonus Progression for both fixtures.\nPerception and the saves agree with the export; skills read high\nbecause the variant's skill bonus covers every skill (#2813).\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T17:09:16+10:00",
          "tree_id": "a27a9162d516884c553da12f644a45d870d5e7ec",
          "url": "https://github.com/DavidDudson/pioneer/commit/6ef24f4325ab57bf7db426ee570f6d2d9ef57a39"
        },
        "date": 1796541754674,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4666,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6810,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a6c2f4dd533f755d3e266c865ece6baffa9f89de",
          "message": "docs(i18n): add translator guide and glossary seed (#2780)\n\nContributors had no written path for adding or fixing a translation.\nThe guide covers catalog layout, adding a locale, ICU basics, tone,\nthe pseudo-locale and the pull request workflow from ADR-0084. The\nglossary seeds core German terms with licence notes; French waits for\na confirmed official source. The account language picker links to it.\n\nRefs #2211\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T17:10:05+10:00",
          "tree_id": "a0b86277ffb42aa1273acc054da9d0c0194424fb",
          "url": "https://github.com/DavidDudson/pioneer/commit/a6c2f4dd533f755d3e266c865ece6baffa9f89de"
        },
        "date": 1796541793628,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4666,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6810,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 210,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bce3dc9fafd6cba309f39d484a24f41cd274856f",
          "message": "fix(content): familiar feats no longer grant the Pet feat (#2786)\n\nFamiliar, Animal Accomplice, Leshy Familiar, Familiar (Witch),\nDraconic Familiar, Spirit Familiar (Animist) and Emissary Familiar\neach carried a GrantItem that resolved to the Pet feat, so taking\none also gave the character Pet. Drop those grants and add a\ncommitted-pack check that no familiar entry grants Pet.\n\nCloses #2266\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T17:11:30+10:00",
          "tree_id": "e23ae64a34f0de86dc2997202d8aaeeef3d3ea5a",
          "url": "https://github.com/DavidDudson/pioneer/commit/bce3dc9fafd6cba309f39d484a24f41cd274856f"
        },
        "date": 1796541808289,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 479,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4666,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1266,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6810,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4d479ebce133fdb91e375aec78fcf19e9d2fe07f",
          "message": "feat(content): Evergreen Harvestman's Blessing as a permanent boon (#2814)\n\n* feat(content): Evergreen Harvestman's Blessing as a permanent boon\n\nAdd the homebrew Evergreen pack with Harvestman's Blessing (+1 Hit Point\nper level). Characters carry boons in build.boons (schema version 26);\nthey join the grant roots like effects. A Pathbuilder import whose bonus\nHit Points equal the level takes the boon, so Briar Rose reaches 151.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(interop): cover boon import boundaries and a missing pack\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(api): Briar Rose's Max HP now matches Pathbuilder\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T17:15:02+10:00",
          "tree_id": "3ad279b2e9cf75755bbbd1ab4759b1cdf06abe6a",
          "url": "https://github.com/DavidDudson/pioneer/commit/4d479ebce133fdb91e375aec78fcf19e9d2fe07f"
        },
        "date": 1796542124741,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 480,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4667,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1269,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6811,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 207,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2d0312bca32a900773e99daeb2b0000b96bc6755",
          "message": "feat(importer): translate mergeable RollOption toggles (#2725)\n\n* feat(importer): translate mergeable RollOption toggles\n\nRollOption gains `mergeable` (Foundry's: the toggles of one option across a\ncharacter's items pool their suboptions into one switch). The translator keeps it\ninstead of leaving the element for the backlog; the engine reads it later (#817).\n\nRe-imported RollOption across 31 packs: backlog 364 to 145 (spellshape,\nmagical-commanders-banner, divine-spark, epithet, blood magic, change-shape).\nWhat is left reads `disabledIf`, `count`, `requiresEquipped` or an option\nbuilt from a pick or actor flag.\n\nRefs 1190\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(importer): say the engine does not pool mergeable toggles yet\n\nRefs 1190\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): keep alwaysActive toggles out and namespace suboption predicates\n\nA RollOption with alwaysActive stays in the backlog: a toggle cannot say\n\"always on, only the suboption changeable\" yet. A predicate that reads\n<option>:<suboption> of a toggle in the same entry is now under the option\nnamespace the toggle sets, so the rules that read a suboption activate.\n\nRe-imported RollOption: backlog 364 to 188. Predicates of the entries that\ngained a toggle are patched to match.\n\nRefs 1190\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T18:29:49+10:00",
          "tree_id": "0f99613fd551224928647eb26c052fbd5b21cf86",
          "url": "https://github.com/DavidDudson/pioneer/commit/2d0312bca32a900773e99daeb2b0000b96bc6755"
        },
        "date": 1796546621868,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 480,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4672,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1270,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6817,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f778aec44fc246356677c066afae7a8d8daec50a",
          "message": "chore(sheet): seed a druid with an animal companion for the sheet (#2795)\n\n* chore(sheet): seed a druid with an animal companion for the sheet\n\nNo seeded character had a companion, so the companion stack's sheet layers\ncarried story screenshots only and nothing exercised rolling, Command or\nSupport on the real sheet. The Player One dev user now has Wren Thornwood, a\nlevel 4 druid of the Animal order with Ash, a mature wolf. The seed is\nidempotent and a db test checks the picks still fill valid slots.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(sheet): stop exporting the seeded companion species slot\n\nKnip flags it as an unused export.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T18:30:45+10:00",
          "tree_id": "26782d57f2bdbcfda17bc277878e3bc59a41043f",
          "url": "https://github.com/DavidDudson/pioneer/commit/f778aec44fc246356677c066afae7a8d8daec50a"
        },
        "date": 1796546715215,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 480,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4672,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1270,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6817,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8408104a1202c22db8790e886657f9f6c67b74f3",
          "message": "test(interop): pin the Pathbuilder item name variants that match (#2791)\n\n* test(interop): pin the item name variants the import matches\n\nStaff of Nature's Vengeance (Greater), Rope of Climbing (Lesser) and\nthe Feather Token variants already resolve to their items; keep them\nfrom regressing. Aeon Stone (Azure Briolette) has no loaded item.\n\nRefs #1596\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(interop): act on review findings for the pathbuilder import stack\n\nRefs #1596\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(interop): derive the import report from the enabled variants\n\nRefs #1596\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(interop): rebase the pathbuilder import stack onto current main\n\nSkip the bonus HP effect when Harvestman's Blessing already covers it, and\nrefresh the Mordred baselines for the Automatic Bonus Progression.\n\nRefs #1596\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T18:30:22+10:00",
          "tree_id": "42f628b5650563f60289cade0b9e3257368f14db",
          "url": "https://github.com/DavidDudson/pioneer/commit/8408104a1202c22db8790e886657f9f6c67b74f3"
        },
        "date": 1796546741289,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 480,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4672,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1270,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6814,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 224,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6935797d857ec47ea064d316868d5c7fb2941632",
          "message": "feat(content): map renamed legacy entries to their Foundry documents (#2807)\n\n* feat(content): add the legacy-only traits chaotic, evil, good, lawful, open\n\nLegacy and a few remaster NPC entries use these traits, but the vocabulary\nhad no entries for them, so the import reported them as outside it. Add\nthem as OGL entries cited to the Core Rulebook. The pre-remaster pin has no\ndescription for them, so the catalog test lists them as without one.\n\nRefs #1874\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): register the legacy traits in the core-rules catalog\n\nThe trait file was committed but not imported by core-rules-packs, so\nthe importer and the catalog did not see the new traits.\n\nRefs #1874\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): add the legacy school, metamagic and half-ancestry traits\n\nA dry run of the Core Rulebook at the 5.8.3 pin also meets the spell\nschools, metamagic, half-elf and half-orc, none of them in the\nvocabulary. Add them as OGL entries beside the alignment traits.\n\nRefs #1874\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): link six more remaster entries to the legacy ones they replace\n\nRe-running content-supersedes after the latest imports finds six pairs\nwhere both entries are now in the packs (ammunition and one spell).\n\nRefs #1875\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): import the legacy entries Foundry rewrote in place\n\nFoundry rewrote Dwarf, Bola and the other replaced entries as remaster\ndocuments in 5.9.0. 5.8.3 is the last release that still holds their\npre-remaster text with OGL publication data, so pin it as the legacy\nrelease of the books that take them (core-rulebook, advanced-players-\nguide, secrets-of-magic, rage-of-elements) and re-run --replaced-legacy.\nIt adds 1,936 entries and the supersedes links they allow; the rest of\nthe books gain nothing and keep their pin.\n\nLegacy runes stay out: they share slugs with the remaster runes and the\nrune catalog tests assume one rune per slug. The seven legacy classes\nthe import brings in take the roles of their remaster namesakes, and the\ncatalog lists aasimar and tiefling as feat traits without an entry.\n\nRefs #1887, #1875\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): map renamed legacy entries to their Foundry documents\n\nAdd content/import/aliases/<book>.json, AoN name to Foundry slug, and let\nselectReplacedLegacy match a replaced entry through it. Most of the 510\npairs the audit listed have no Foundry document to map to (domains,\nlanguages, hazards, familiar abilities, grade variants), so the table\nholds the 19 real renames. Those documents were already imported but had\nno AoN link; set it, which gives 16 supersedes links. Oath of the Slayer\nnow replaces nine oaths, so the supersedes limit rises from 8 to 10.\n\nRefs #1888\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): take replaced legacy entries Foundry files elsewhere (#2808)\n\n* feat(content): take replaced legacy entries Foundry files elsewhere\n\nAoN lists some replaced entries under a different book than Foundry\nfiles their documents in. Place each such entry under the legacy book\nthat holds its document, so the document's own book wins, and import\nthe 8 feats that were left out.\n\nRefs #1889\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(content): tidy replaced-legacy placement after review\n\nName the placed map once in the importer, simplify listUnder and cover\nplaceMisfiled with tests.\n\nRefs #1889\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(web): raise the initial bundle error budget for the new content pack chunks\n\nFour more lazy pack imports in ogl-packs.js grow the chunk manifest in the\ninitial bundle, which put it 133 bytes over the 1.25 MB error limit. Fail\nat 1.26 MB; the warning stays at 1.20 MB.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T20:13:51+10:00",
          "tree_id": "1814724ce29da7a5163b0774bf13ae2f89e13817",
          "url": "https://github.com/DavidDudson/pioneer/commit/6935797d857ec47ea064d316868d5c7fb2941632"
        },
        "date": 1796552304530,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4841,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1276,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7084,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0351be3669f4fc856b3390afa81ed879e5adaade",
          "message": "perf(web): keep the content packs out of the web bundle (#2830)\n\nThe web app reached every official pack through the @pioneer/rules/catalog\nbarrel (officialPacks, contentCatalog), so esbuild bundled 99 MB of pack\nJSON as lazy chunks. The barrel now exports only coreRulesCatalog, the one\npack the web reads; officialPacks, contentCatalog and checkedLoader move to\n@pioneer/rules/catalog/official-packs for the api, tools and specs.\n\nCloses #2818\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T21:16:23+10:00",
          "tree_id": "8c87b4324ac3e95a0962487d8ba5c70e256dd5a5",
          "url": "https://github.com/DavidDudson/pioneer/commit/0351be3669f4fc856b3390afa81ed879e5adaade"
        },
        "date": 1796556036806,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4841,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1276,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7084,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c33387b1128ff208b88f1118c15b29ba7e3965ed",
          "message": "ci(nx): report the cache hit rate per job (#2831)\n\n* ci(nx): report the cache hit rate per job\n\nEach check and test job now tees its Nx run to a log, and a report step\nreads hits, misses and the cache size before and after the run into the\njob summary, plus one nx-cache line in the log for counting across runs.\n\nRefs #2823\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(tools): handle a missing Nx log and cover more report cases\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T21:19:39+10:00",
          "tree_id": "50b2813569155f727ed4e4a9d740752493af2d6b",
          "url": "https://github.com/DavidDudson/pioneer/commit/c33387b1128ff208b88f1118c15b29ba7e3965ed"
        },
        "date": 1796556262311,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4841,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 225,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1276,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7084,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 225,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a98d1f9b4b3b428983cecb5d54d2d632571f3adc",
          "message": "perf(rules): stop tsc inferring the pack JSON in rules-catalog specs (#2833)\n\nEleven specs and testing/condition-entries imported content/packs JSON by\nliteral specifier, so resolveJsonModule made tsc infer 13 pack files\n(195k lines) on every rules-catalog typecheck. Read them through\ntesting/pack-entries, which builds the specifier at runtime and validates\nwith ContentEntryFile.\n\nrules-catalog tsc --noEmit: check time 14.36s -> 2.20s, types 409k -> 156k,\nmemory 1.25 GB -> 0.57 GB.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T21:22:58+10:00",
          "tree_id": "7a9a8d4e040c2bf09a28f0bb872ea7f3751e5d15",
          "url": "https://github.com/DavidDudson/pioneer/commit/a98d1f9b4b3b428983cecb5d54d2d632571f3adc"
        },
        "date": 1796556471959,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4838,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 229,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1275,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7084,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f7e35d59ce3c20637da5deb8808464809c49f11f",
          "message": "perf(test): stop character spec builds bundling every content pack (#2834)\n\nThe character specs reached every official pack through officialPacks, so each\nspec build bundled all 57 packs' JSON (about 99 MB) as lazy chunks even though\nthe specs read seven. They now import @pioneer/rules/catalog/spec-packs: core\nrules, Player Core 1 and 2, Divine Mysteries, Howl of the Wild, Mwangi Expanse,\nGM Core and Evergreen. The Pathbuilder import spec keeps officialPacks.\n\nThe trained-marks spec listed backgrounds from five books outside spec-packs; it\nnow names the two (Acolyte, Pilgrim) the spec packs hold.\n\nCloses #2819\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T21:33:16+10:00",
          "tree_id": "d59f5a22d945f094dcb021942e4cfbb04a6d33cf",
          "url": "https://github.com/DavidDudson/pioneer/commit/f7e35d59ce3c20637da5deb8808464809c49f11f"
        },
        "date": 1796557078383,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4841,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1275,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7084,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 223,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "95c7f618d3ce4e23c159fc7d8976cfed46acf2a3",
          "message": "docs(web): record the ngp and TypeScript 7 evaluation (#2835)\n\n* docs(web): record the ngp and TypeScript 7 evaluation\n\nRefs #2825. Findings only; no build change.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): stop exporting roll option helpers nothing imports\n\nknip fails lint:workspace on main for these two unused exports.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T21:43:23+10:00",
          "tree_id": "a9ae88fef5694a559fc83108731cfaf04390b775",
          "url": "https://github.com/DavidDudson/pioneer/commit/95c7f618d3ce4e23c159fc7d8976cfed46acf2a3"
        },
        "date": 1796557684249,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4841,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1275,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7084,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5f67eda5e315f9d6127e4e48602bf14b5a8d3270",
          "message": "feat(sheet): breakdown behind the companion's numbers (#2796)\n\n* feat(sheet): breakdown behind the companion's numbers\n\nThe companion card showed totals with nothing behind them, while the\ncharacter's own statistics open onto their lines. Each of Ash's Hit Points,\nAC, saves and Perception now opens in place onto the lines the engine\nderived (species, level, attribute, proficiency, tier), and hovering a skill\nor attack roll shows the same lines. A roll names those sources in the roll\nhistory, so a +10 reads as what makes it up.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(sheet): add de and fr text for the companion breakdown\n\nThe breakdown added en keys for the companion card's maximum Hit Points\nand the breakdown line labels. The de and fr bundles must carry the same\nkeys, or the rules messages loader no longer typechecks.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T21:59:00+10:00",
          "tree_id": "e3a7c863b67fcdf029265bb94181cc812eeadcb0",
          "url": "https://github.com/DavidDudson/pioneer/commit/5f67eda5e315f9d6127e4e48602bf14b5a8d3270"
        },
        "date": 1796558603468,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4844,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1275,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7085,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "473094e9a34e86d6bfe9fe6b0ce587edfad4338c",
          "message": "perf(nx): cache the content tools as Nx targets (#2836)\n\n* perf(nx): cache the content tools as Nx targets\n\ncontent-import --dry-run and the coverage report only read, so Nx can\nreplay them. Attach both to content-packs, the project that owns the\ncommitted content, with the tool sources, interop and rules libraries\nand content/ as inputs. Write forms and aon-* stay uncached: a hit would\nskip the write, and aon-* fetch live pages.\n\nRefs #2832\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* perf(nx): key content tool caches on every library\n\nThe tools reach shared and character through the path aliases, so a\nnarrower input list could replay a stale result. Trim the doc comment and\ntable-drive the target test.\n\nRefs #2832\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-06T22:06:45+10:00",
          "tree_id": "9796b56edb8ac1c264f454a632f45ecdec9e72cf",
          "url": "https://github.com/DavidDudson/pioneer/commit/473094e9a34e86d6bfe9fe6b0ce587edfad4338c"
        },
        "date": 1796559063196,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4844,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 207,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1276,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7088,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d09278aa044cf593d3cfcf6f05578fb49500e96e",
          "message": "chore(testing): audit specs against the unit-test rules and fix them (#2845)\n\n* ci(test): report per-spec durations and add a spec audit tool\n\nCI sets SPEC_TIMINGS_DIR on its test jobs; the Nx test inference then adds a\nJUnit reporter to each bun and Angular test target, and the directory is\nuploaded as an artifact. tools/spec-audit-run.ts measures every spec against\nthe unit-test rules (size against the unit, doubles, call asserts, repeated\nsetup, snapshots, wall clock, tests with no assertion) and merges the\ndurations. docs/testing/spec-audit.md holds the baseline.\n\nRefs #2837\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(identity): replace spies with stateful fakes in the account specs\n\naccount-preferences, account-table-views and account-page now use small fakes\nthat keep what they were told (what is showing, what was saved, who is signed\nin) and assert that, in place of vi.fn call-count asserts. The same 14, 7 and 5\nbehaviours are kept; preference-routes shares one request helper.\n\nRefs #2837\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(frontier): replace spies with recording fakes in nine specs\n\nRefs #2837\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(character): use fakes and whenStable in sheet specs\n\nRefs #2837\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(legal): import constants and builders in specs\n\nRefs #2837\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(routes): share one request client across the route tests\n\nRefs #2837\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(testing): record the spec audit totals and the spec rule\n\nRefs #2837\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(testing): tighten specs after review\n\nRefs #2837\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(testing): address review feedback on the audit tool\n\nRefs #2837\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(routes): unexport the fixtures routeClient replaced\n\nRefs #2837\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(testing): read regex literals, comments and callbacks in the audit\n\nSkip regex literals and comments when matching parentheses, allow\nwhitespace before the call a table returns, and check assertions only\ninside the callback, not the title.\n\nRefs #2837\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(testing): repair the specs and checks CI found failing\n\n- Foundry book titles test skips Pioneer's own book\n- tab-panel component coverage exemption keeps only its story\n- evergreen joins the official pack ids\n- level-20 Cleric build leaves two Domain Initiate picks unfilled\n- rime crystal and merciful balm get owned-weapon ChoiceSets\n- roll damage label names its target, matching the visible text\n- rolled statistics show their \"from form\" badge again\n- header portrait spec uses a decodable PNG\n\nRefs #2837\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-07T06:36:30+10:00",
          "tree_id": "26297a6a9798325c2600cbbfc3ca5ccec86b1355",
          "url": "https://github.com/DavidDudson/pioneer/commit/d09278aa044cf593d3cfcf6f05578fb49500e96e"
        },
        "date": 1796589674835,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4845,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1276,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7089,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fb4f09ddc6fc920cb5d6db8fc9814d0cd6df9c76",
          "message": "perf(character): scan the spell list once per slot place (#2850)\n\npreparedSlots filtered every spell the content holds for each prepared and\nrepertoire slot, so a Wizard's five cantrip slots and three slots per rank\nran the same scan again and again, on every characterSlots call of a\ngeneration. Slots that share a place (entry, pool, rank, or a floating\nslot's choice) offer the same spells, so each place is scanned once per call.\n\nProfile of three level 20 Wizards, seeds 3-5 (bun --cpu-prof): preparedSlots\nfell from 23% of the run to about 6%; the run from 17.1 s to 15.1 s. The\ngenerate-character and generate-locks API tests went from 72.2 s to 69.2 s.\nfeatSlotLevelsOf (33% of the run) is untouched.\n\nRefs #2778\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T20:14:18+10:00",
          "tree_id": "285ca68e3c91bbad44f626a9bfc8e7bf014dc0a6",
          "url": "https://github.com/DavidDudson/pioneer/commit/fb4f09ddc6fc920cb5d6db8fc9814d0cd6df9c76"
        },
        "date": 1796984280977,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4844,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1276,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7088,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "efca861732f3082ddef3b4e6f4ec15faa93c2745",
          "message": "feat(play): add crafting projects (#2864)\n\nA character can keep one crafting project in the build: the item with its\nlevel and price from the day it started, the raw materials paid and the\ndays worked. Starting needs a formula in the book that is not archived\nand an item no higher than the character's level, and pays half the\nprice. The first four days are the setup. Finishing takes the rank and\nthe degree of the Crafting check: a success adds the item and pays the\nrest of the price, less what each extra day takes off at the Earn Income\nrate; a failure returns the materials and a critical failure spoils a\ntenth. Giving the project up returns them in full. Every coin movement is\na crafting ledger entry. Schema version 28.\n\nThe Downtime tab gets a Crafting section, with en, de and fr messages.\n\nCloses #2389\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T22:24:08+10:00",
          "tree_id": "083c57903ad6aa6dcb924edc273ba5757cdff181",
          "url": "https://github.com/DavidDudson/pioneer/commit/efca861732f3082ddef3b4e6f4ec15faa93c2745"
        },
        "date": 1796992089736,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4853,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1275,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7097,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0da5aaf052174a01c3f6d670860afbc12d273464",
          "message": "feat(importer): resolve archetype pages and heritage ancestries (#2867)\n\nAn archetype journal page titled \"War Mage (Class Archetype)\" or \"Godling (Rare)\" never\nmatched its dedication, so its feats had no archetype. The title's note is now left out\nof the archetype's name and slug.\n\n--apply-references <archetype,ancestry> takes the references the import now resolves into\nthe committed feats and heritages whose backlog lists them, adds the archetypes the\npack lacked, and clears the answered gaps. Applied: 87 feat archetypes, 13 new\narchetypes, 8 heritage ancestries. 199 archetype feats stay reported: no journal\npage links them. 5 ancestries stay reported: their ancestry is in no committed pack.\n\nCloses #2566\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T22:24:49+10:00",
          "tree_id": "222c7c8c69a81f27b3b3345038f3acf8e1f7e4d4",
          "url": "https://github.com/DavidDudson/pioneer/commit/0da5aaf052174a01c3f6d670860afbc12d273464"
        },
        "date": 1796992129007,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4854,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1276,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7099,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "0834f23086b331f74f90e33f1258fb42ad5c8967",
          "message": "feat(content): vessel spells and focus points from apparitions (#2859)\n\n* feat(content): vessel spells and focus points from apparitions\n\nEach apparition grants its vessel spell to the Animist's focus entry,\ngated on `apparition-primary:<slug>`, so only the primary apparition's\ncounts. Apparition Attunement gives the focus entry.\n\nA focus pool followed only from focus spells, so Third and Fourth\nApparition, which add a Focus Point with no spell of their own, could not\nraise it. A new `FocusPool` element adds points to a focus entry's pool\n(at most 3 in all), and each of the two features carries one. Briar Rose's\npool is 3, so the focus-points discrepancy is gone; the vessel spells of her\nother attuned apparitions stay Pathbuilder-only, as only the primary's is a\nfocus spell.\n\nRefs #2521\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* docs(pathbuilder): name the held outcome in placement comments\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T22:25:26+10:00",
          "tree_id": "e7aa4b87b8d10d223ee3324d1262a18e77c4ea00",
          "url": "https://github.com/DavidDudson/pioneer/commit/0834f23086b331f74f90e33f1258fb42ad5c8967"
        },
        "date": 1796992155500,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4858,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1275,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7103,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4f125f90cc0fba41fd93968fd1eabb7ef371f75e",
          "message": "chore(infra): uptime monitoring, error alarms and paging (#2847)\n\nRoute 53 health check on /api/health, Lambda error and 500-log alarms,\npaged to one email through SNS. docs/monitoring.md covers signals, cost,\nlogs and what to do when paged.\n\nRefs #116\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T22:26:28+10:00",
          "tree_id": "17b2ef58f0726cf54a168b57b495c7bea56be8e1",
          "url": "https://github.com/DavidDudson/pioneer/commit/4f125f90cc0fba41fd93968fd1eabb7ef371f75e"
        },
        "date": 1796992234332,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4858,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1276,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7104,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4d84bb3934e74834eaed4b15375055d2c96540a4",
          "message": "test(interop): table-drive the translate specs in foundry (#2855)\n\ntranslate-strikes and ten other translate-* specs use builders and test.each tables in place of copied arrange lines. 783 tests pass; repeated setup lines fall, for example strikes 33 to 0, roll-elements 21 to 0.\n\nMutation check: keeping replaceAll false on a strike fails translate-strikes.\n\nRefs #2841\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T22:25:52+10:00",
          "tree_id": "eb6ee1fa9ef0fc0c04539b210ac4c72cf9037303",
          "url": "https://github.com/DavidDudson/pioneer/commit/4d84bb3934e74834eaed4b15375055d2c96540a4"
        },
        "date": 1796992235782,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4858,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1275,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7103,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "566a66f7ecdf704600bdfe610d25790fbaa925b3",
          "message": "fix(content): check the Support and maneuver wording against Player Core (#2876)\n\nSupport Benefit and Advanced Maneuver text matches Player Core pp. 206-210 for all species. Corrects the Wolf Support rules to read creatures it threatens, and the Support action to state the move-only rule, the rider rule, page 206 and its Archives of Nethys link.\\n\\nCloses #2794.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T22:27:17+10:00",
          "tree_id": "fdf7a47c3839b789c22df8c801b464944f73766e",
          "url": "https://github.com/DavidDudson/pioneer/commit/566a66f7ecdf704600bdfe610d25790fbaa925b3"
        },
        "date": 1796992279253,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 484,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4861,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1276,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7108,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b325cfff5637348ec650598b31f7a4cf521f0d50",
          "message": "feat(content): import the Absalom and Grand Bazaar books for two ancestries (#2904)\n\nRegisters absalom-city-of-lost-omens and the-grand-bazaar as pre-remaster OGL books\n(whole), maps their Foundry titles, adds their Section 15 notices to the Legal page\nand NOTICE.md, and imports their entries from the pf2e-8.6.0 pin: 37 for Absalom,\nCity of Lost Omens (with the Azarketi ancestry) and 398 for The Grand Bazaar (with\nthe Poppet ancestry). 19 Grand Bazaar property runes are recorded as rule gaps.\n\n--apply-references ancestry takes the Azarketi ancestry into the 4 Ancestry Guide\nheritages and the Poppet ancestry into tsukumogami-poppet; no ancestry gap remains.\n\nCloses #2896\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T22:41:27+10:00",
          "tree_id": "dd43b69b287a854b38663f5c1455c98d298db515",
          "url": "https://github.com/DavidDudson/pioneer/commit/b325cfff5637348ec650598b31f7a4cf521f0d50"
        },
        "date": 1796993167954,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4884,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1317,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7185,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2e4b87ed62a8c4f0a0a19db679fec73ddeb5be31",
          "message": "feat(interop): record why each ignored Pathbuilder field is dropped (#2902)\n\nThe reader ignored eleven build fields of both fixtures with no record of\nwhy. IGNORED_BUILD_FIELDS now lists each with its reason (no character\nfield for age, gender, alignment and xp; size comes from the ancestry;\nresistances and proficiencies come from rules; formula and pets wait for\ntheir stories).\n\nA test fails on a fixture field that is neither read nor listed, so the\nnext field Pathbuilder adds is decided, not dropped by accident. The\ncharacter model doc names the list.\n\nCloses #2573\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T22:43:23+10:00",
          "tree_id": "07e893f03769c0f7ac60e1e78095e06db5784770",
          "url": "https://github.com/DavidDudson/pioneer/commit/2e4b87ed62a8c4f0a0a19db679fec73ddeb5be31"
        },
        "date": 1796993670143,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4887,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1317,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7185,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 223,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "faa64770e87f315cfd13d47f4c0ca20d86d0d67d",
          "message": "feat(importer): drop creature self effects pointing at left-out effect items (#2900)\n\nA creature ability's selfEffect names an effect item the import leaves out on purpose, so it\nhas nothing to resolve to and is no longer reported as an unresolved reference.\n\nA reaction whose trigger is only an @Localize glossary line already takes the trigger from\nthe lang table; a test now pins that. The remaining abilities.trigger gaps are reactions\nwritten as prose with no trigger paragraph, which this does not change.\n\nRefs #2895\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T22:44:03+10:00",
          "tree_id": "09b62bf493a181911b6292589e658cbd32fd7271",
          "url": "https://github.com/DavidDudson/pioneer/commit/faa64770e87f315cfd13d47f4c0ca20d86d0d67d"
        },
        "date": 1796993838269,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4887,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1317,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7185,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a097882bdaa245c55a57583db6405250d2e03172",
          "message": "fix(importer): correct misspelt inflicts options at import (#2898)\n\nPack content reads inflicts:immobolized and inflicts:paralysis, which no check\nstates. Predicates and @Check options now spell them inflicts:immobilized and\ninflicts:paralyzed, and the two committed entries that carried them follow.\n\nRefs #2668\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T22:45:00+10:00",
          "tree_id": "bd2ff2a3b9078bac474111a11ec7e3f61b34e2fc",
          "url": "https://github.com/DavidDudson/pioneer/commit/a097882bdaa245c55a57583db6405250d2e03172"
        },
        "date": 1796993879541,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4888,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1317,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7187,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9aae2d10d8c2d20658ceda90d2787140751704bc",
          "message": "fix(import): skip non-primary apparition vessel spell gaps (#2906)\n\n* fix(import): skip non-primary apparition vessel spells as gaps\n\nPathbuilder lists the vessel spell of every attuned apparition, but only\nthe primary apparition's can be cast (Apparition Attunement). The\nimporter reported the others as not-granted; they are expected, so it no\nlonger does.\n\nCloses #2881\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(import): read the primary apparition from the predicate\n\nWalk the predicate for a required primary-apparition option instead of\nmatching its serialised text, so a negated or optional form is not taken\nfor primary-only.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T22:45:38+10:00",
          "tree_id": "4bf0a09fb408e92756cc641692401fa8acccb076",
          "url": "https://github.com/DavidDudson/pioneer/commit/9aae2d10d8c2d20658ceda90d2787140751704bc"
        },
        "date": 1796993901359,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4888,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1317,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7187,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ef5c8a565be709c9313896e5378e87e32aec38fc",
          "message": "feat(importer): resolve archetype feats by their dedication (#2907)\n\n* feat(importer): resolve archetype feats by their dedication prerequisite\n\nA feat no archetype journal page links now takes the archetype of the\ndedication its prerequisites name, looked up among the committed archetypes\nof every pack; a reprint takes the remastered book's archetype. Feats whose\ndedication or archetype is in no pack are listed by the run.\n\nApplied to the committed packs with --apply-references archetype.\n\nCloses #2894\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): resolve a dedication only when it is the only one named\n\nA feat that names a dedication no pack holds beside one it does stays\nunresolved; dedication names match whole words only.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T22:53:12+10:00",
          "tree_id": "0418a23047e8f5b17a209c258022f853467ad55c",
          "url": "https://github.com/DavidDudson/pioneer/commit/ef5c8a565be709c9313896e5378e87e32aec38fc"
        },
        "date": 1796993903884,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4889,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1318,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7188,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4b34d5ef36bf2dcfdda796dbf598c3bacf726ba8",
          "message": "feat(i18n): route hand-joined lists and name sorts through LocaleFormat (#2857)\n\n* feat(i18n): route hand-joined lists and name sorts through LocaleFormat\n\nLists of names and sorts of displayed text used `.join(', ')` and\n`localeCompare` with the browser default. They now go through\n`LocaleFormat.list`, `compare` and `compareNames`, so the UI locale\ndecides the separators, conjunction and collation.\n\nPure helpers take a `Pick<LocaleFormat, ...>` like they take `translate`;\nthe property kinds get `formatList` on their context. Adds de, ar and ja\nspecs for the skill note, the locale picker and the key item runes.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(i18n): tighten the locale specs and sort spell filter options by locale\n\nSpell filter option labels now sort with the locale comparator instead of\nlocaleCompare. The locale specs use fixtures a comma join or a code-unit\nsort cannot pass: a German list format for the property kinds, umlaut names\nfor the locale picker, and a picker option note under de, ar and ja. The\nspell filter spec expects the localized list.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:00:20+10:00",
          "tree_id": "fc8d50694b4094462265113a00191895f6f32c92",
          "url": "https://github.com/DavidDudson/pioneer/commit/4b34d5ef36bf2dcfdda796dbf598c3bacf726ba8"
        },
        "date": 1796994325736,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4889,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1318,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7188,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "aeb35994f21e773cacf206708d9a1036c32d6c81",
          "message": "feat(engine): record why dual class skill ranks differ in imports (#2908)\n\n* feat(interop): keep a repeated gradual boost as a rule break\n\nA Pathbuilder export can boost one attribute twice inside a Gradual\nAttribute Boosts group (Mordred's Cha at levels 3 and 4). The importer\ndropped the second as an unplaced boost, leaving his Cha modifier and\nchampion focus spell DC one low.\n\nThe import now keeps the repeat in its level's slot. attributeModifiers\ncounts every boost, and repeatedBoosts lists the repeats as rule breaks\n(ADR-0064), worked out on every read. The import report counts them in\nruleBreakingPicks.\n\nCloses #2782\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(interop): record why each ignored Pathbuilder field is dropped\n\nThe reader ignored eleven build fields of both fixtures with no record of\nwhy. IGNORED_BUILD_FIELDS now lists each with its reason (no character\nfield for age, gender, alignment and xp; size comes from the ancestry;\nresistances and proficiencies come from rules; formula and pets wait for\ntheir stories).\n\nA test fails on a fixture field that is neither read nor listed, so the\nnext field Pathbuilder adds is decided, not dropped by accident. The\ncharacter model doc names the list.\n\nCloses #2573\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(engine): record why a dual class's skill ranks differ from Pathbuilder's\n\nThe engine already follows the Gamemastery Guide for a dual class: the\nlarger number of additional skills and a skill increase once per level.\nPathbuilder gives the sum of the additional skills and both classes'\nincreases. Taking that way closes all 7 of Mordred's skill rank gaps and 6\nof Briar Rose's 13, so the engine count is right and the difference is\nPathbuilder's. The golden test records the cause; a domain test pins that\ntwo classes with the same increase levels do not double them.\n\nThe other 7 of Briar Rose's gaps have no found cause yet and say so.\n\nCloses #2905\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:01:02+10:00",
          "tree_id": "b4909b67e9eab514de0d14c4bc936206674db657",
          "url": "https://github.com/DavidDudson/pioneer/commit/aeb35994f21e773cacf206708d9a1036c32d6c81"
        },
        "date": 1796994328789,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4889,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1317,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7188,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3cb80b4a9c5e22323a3017f5a482f294e2c6e8fd",
          "message": "feat(content): model apparition avatar forms (#2909)\n\n* feat(content): model apparition avatar forms\n\nEach apparition's avatar form was prose in its class feature. Add a\npolymorph BattleForm effect per form (Huge, AC 25 + level, 30 temporary\nHit Points, Athletics +35, Strikes at +33) to the pack of the book that\nprints it, and a catalog test that every Avatar block has one.\n\nRefs #2880\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(content): check each avatar form's speeds, strikes and immunities\n\nReview of the avatar forms: make the catalog test table-driven per form,\ncompare the committed Avatar effects with the table, and word the effect\ntext with the form name and its immunities.\n\nRefs #2880\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:01:28+10:00",
          "tree_id": "e551203e4f14cd76be3faf75bd339c16f3f85a88",
          "url": "https://github.com/DavidDudson/pioneer/commit/3cb80b4a9c5e22323a3017f5a482f294e2c6e8fd"
        },
        "date": 1796994452569,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4889,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 228,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1317,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7191,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 225,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d25204d0c398bd35a545f35f75563f7fd8bd63bc",
          "message": "feat(play): learn and forget rituals on the build (#2939)\n\nTwo new edits put a ritual the content defines on the character's known\nrituals or take it off. Learning one no loaded pack has, or past the most a\nbuild lists, is refused; learning a known one again keeps the order. The\nconfiguration drawer gets a Known rituals section to learn and forget. The\nboon and ritual list edits share one content-list edit, and the patch\nkind helpers move out of character-patch to keep it under the line limit.\n\nRunning a ritual (rolled primary check, secondary casters, cost through the\nledger) is not part of this change.\n\nPart of #516\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:41:26+10:00",
          "tree_id": "4719555117802ecfbdcc7b4ebb1b06230f95322a",
          "url": "https://github.com/DavidDudson/pioneer/commit/d25204d0c398bd35a545f35f75563f7fd8bd63bc"
        },
        "date": 1796999907224,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4891,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7254,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "58907eb31fbded88231f4c5c38b88129cc35bf85",
          "message": "feat(content): offer one draconic sorcerer dedication (#2935)\n\nSorcerer Dedication listed the draconic bloodline once per exemplar. It now\nlists it once and asks for the exemplar in a second choice that only shows\nonce draconic is picked. Basic Bloodline Spell reads the exemplar from\nfeat:sorcerer-dedication:draconic:<tradition>.\n\nCloses #994\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:42:11+10:00",
          "tree_id": "960c31d35e8ea429126562ad0677aa52367dd4fb",
          "url": "https://github.com/DavidDudson/pioneer/commit/58907eb31fbded88231f4c5c38b88129cc35bf85"
        },
        "date": 1796999999418,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4891,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7254,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 226,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "19eb7735dcdad8cbd8fd143c8f270ff6bf9a966e",
          "message": "test(interop): finish the repeated lines in the foundry translate specs (#2926)\n\nShare the repeated rule key through small builders, table-drive the remaining\ncases with object rows and wrap the select-entries and enricher setup in\nhelpers.\n\nRefs #2893\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:42:50+10:00",
          "tree_id": "f3960eae2a37665aaab32ad1651360fb19fe2152",
          "url": "https://github.com/DavidDudson/pioneer/commit/19eb7735dcdad8cbd8fd143c8f270ff6bf9a966e"
        },
        "date": 1797000239843,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4891,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7254,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "71d6d46c7b983b6eef94c6f66d4be8643b2b08ec",
          "message": "test(content): pin the companion attacks against Archives of Nethys (#2920)\n\nEach of the 26 companion attacks was compared with the Archives of Nethys\nanimal companion pages (Companions.aspx IDs 66-83): name, traits, dice and\ndamage type. None differed, including the Scorpion stinger, whose extra\npoison is already the species' special rule, and the Horse, whose single\nhoof is listed for both sizes.\n\nThe comparison used the website, not the book pages, and a summarising\nfetch; the test pins the result so a later change shows up.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:43:40+10:00",
          "tree_id": "5d7c57872cff8dde272d6d63e4d9b97a348d39bb",
          "url": "https://github.com/DavidDudson/pioneer/commit/71d6d46c7b983b6eef94c6f66d4be8643b2b08ec"
        },
        "date": 1797000401345,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4894,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7257,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b0c4d7c66f94b471d8314f1a04d35d18dd122de7",
          "message": "docs(interop): document the Pioneer character file and its import (#2916)\n\nCovers the envelope, content references, the two versions, what export\nleaves out, embedded homebrew, and the preview and import endpoints.\n\nCloses #742\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:43:11+10:00",
          "tree_id": "8630e3b3b7df71201c8ec23dbe1da2863c099e74",
          "url": "https://github.com/DavidDudson/pioneer/commit/b0c4d7c66f94b471d8314f1a04d35d18dd122de7"
        },
        "date": 1797000424537,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 502,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4891,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7254,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "01cf4336b970471d35d565bc5b33257507d118ae",
          "message": "test(campaign): share one campaignApp builder across the route specs (#2911)\n\nFive campaign route specs each copied about 40 lines wiring the same\nin-memory services. campaignApp() takes the clock, member directory,\ncharacter directory and pack catalog a spec varies.\n\nRefs #2844\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:44:18+10:00",
          "tree_id": "a409155f1f225d71cc2e166117ce9c68abbc76c8",
          "url": "https://github.com/DavidDudson/pioneer/commit/01cf4336b970471d35d565bc5b33257507d118ae"
        },
        "date": 1797000527465,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4894,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7257,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9a537023d439228eb3d3e690f053f9a787bb0717",
          "message": "feat(importer): weapon roll option range-increment (#2912)\n\nA weapon's roll options now carry `range-increment:<feet>` for a ranged\nweapon, so an AdjustStrike or ItemAlteration over `item:range-increment:*`\nreaches it. `rune:property:*` already reaches Strikes from their altered\nproperty runes.\n\nCloses #1798\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:43:59+10:00",
          "tree_id": "9472b67617fb8f771938f228d66cd3b7a1f7c28e",
          "url": "https://github.com/DavidDudson/pioneer/commit/9a537023d439228eb3d3e690f053f9a787bb0717"
        },
        "date": 1797000546063,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4894,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 232,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7257,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ba3c5ce16372ad02a0359814ad2ef66064ec4d34",
          "message": "test(character-feature): unskip the spell table page spec (#2928)\n\nThe spell table read its height before the layout was stubbed, as the feat\ntable did. Stub it before the sheet opens.\n\nCloses #748\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:44:36+10:00",
          "tree_id": "cca6d7cff0505a3d923f9e2db375021e071dab53",
          "url": "https://github.com/DavidDudson/pioneer/commit/ba3c5ce16372ad02a0359814ad2ef66064ec4d34"
        },
        "date": 1797000595845,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4894,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7257,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e62faf4716eeb462b45037c1474434957260b625",
          "message": "feat(homebrew): edit an entry's sources (#2931)\n\nAn entry's homebrew source can cite a web page. The author sets an optional\nhttp(s) link on the entry editor; the entry's source stays its own pack and\nauthor, and book sources are not offered.\n\nCloses #1140\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:44:48+10:00",
          "tree_id": "2f5cd79c1da46718306a1be5ed769c059f231790",
          "url": "https://github.com/DavidDudson/pioneer/commit/e62faf4716eeb462b45037c1474434957260b625"
        },
        "date": 1797000652143,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4894,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7257,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c8291f1784da87256af68c0bcd1bc18a7916936a",
          "message": "fix(content): put companion-species.json back in the canonical layout (#2922)\n\nThe committed-packs spec (Check (lint tools)) has failed on main since\nthe companion Support Benefit change wrote this pack in compact layout.\nRe-serialised through canonicalJson; no content changes.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:46:33+10:00",
          "tree_id": "70fbb0d850749a478cf717bbacbc28284b764180",
          "url": "https://github.com/DavidDudson/pioneer/commit/c8291f1784da87256af68c0bcd1bc18a7916936a"
        },
        "date": 1797000665437,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4894,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7257,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b4fe02873f34181f9dd9b6aff23515f3867f16b0",
          "message": "perf(api): load generation spec content once per process (#2913)\n\nThe generation specs each loaded the full content catalog, about 4.5 s per file. A shard that runs several files in one bun process now shares one registry per pack set.\n\nPart of #2778\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-11T23:46:04+10:00",
          "tree_id": "6af88792f6c0f4e598b4258d95cc40e8a6de8d1e",
          "url": "https://github.com/DavidDudson/pioneer/commit/b4fe02873f34181f9dd9b6aff23515f3867f16b0"
        },
        "date": 1797000676954,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4894,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7257,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "11d65e7a115bc4daf97fa5892ca3a8278e55b873",
          "message": "feat(content): model signature spells for apparition spells (#2910)\n\n* feat(content): model signature spells for apparition spells\n\nSignatureSpells takes `every: true`, making every spell in the entry's\nrepertoire a signature spell with no signature slots to pick. Animist &\nApparition Spellcasting names its animist-apparition entry with it.\neverySignatureCastRanks gives each repertoire spell the ranks from its own\nup to the entry's highest below 10th, and the sheet tags those spells as\nsignature spells at their top rank.\n\nCloses #2879\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(content): act on mob-review findings\n\n- Rename the sheet's cast-rank map to everySignatureCasts, so it no longer\n  shares a name with the everySignature flag.\n- Shorten the everySignatureCastRanks doc comment and fix a dangling\n  \"The same\" in the repertoire spec.\n- Pin that a picked cantrip is left out of the every-signature cast ranks.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T07:54:39+10:00",
          "tree_id": "112d480e6ad3d47082128a57cf06ee997888efbf",
          "url": "https://github.com/DavidDudson/pioneer/commit/11d65e7a115bc4daf97fa5892ca3a8278e55b873"
        },
        "date": 1797026344575,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4895,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7258,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1eb127087b9a0ab69d2316bb14e6e3cee07c7b5c",
          "message": "fix(sheet): focus, list and skeleton polish in Rest and preparations (#2929)\n\n* fix(sheet): focus, list and skeleton polish in Rest and preparations\n\nFocus moves into the preview when it opens and returns to the action that\nopened it on cancel or confirm. Preview lines are an fr-list, and the\npending state shows four button-shaped skeletons instead of one bar.\n\nCloses #710\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(sheet): refocus the Rest preview when another action replaces it\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T08:21:50+10:00",
          "tree_id": "77391f4ba39bf1f83f6133defcf791e3655b19bc",
          "url": "https://github.com/DavidDudson/pioneer/commit/1eb127087b9a0ab69d2316bb14e6e3cee07c7b5c"
        },
        "date": 1797028285499,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4895,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7258,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 1919,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "5ffc5a552c880f86b2db25daef6a89ab36ac1662",
          "message": "feat(play): craft more than one item at a time (#2944)\n\n* feat(play): craft more than one item at a time\n\nAn item sold in batches (10 arrows for 1 sp) is crafted in whole\nbatches. StartCrafting takes an optional quantity, one batch when\nabsent; the project keeps it with the price of that many, the raw\nmaterials are half of that, and finishing adds the items as one\ninventory line. An item sold singly is made one at a time, and a part\nof a batch is refused. The Crafting section asks for the quantity only\nwhen the item is sold in batches. Schema version 29.\n\nCloses #2888\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(play): name the batch refusal and trim its doc\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(play): expect the empty formula book in the sparse document test\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T08:22:27+10:00",
          "tree_id": "331025450187543c840dd658a77d89852a1b6eb0",
          "url": "https://github.com/DavidDudson/pioneer/commit/5ffc5a552c880f86b2db25daef6a89ab36ac1662"
        },
        "date": 1797028398709,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4898,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 207,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7261,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "74f51ed63b91c8733ee069c95ba8696093329a31",
          "message": "refactor: drop unused exports and barrel re-exports (#2948)\n\nKnip with --include-entry-exports flagged values exported only through a\nbarrel that nothing imports. Un-export the ones used inside their own\nfile, drop their barrel re-exports, and delete isWand (no callers).\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T08:45:03+10:00",
          "tree_id": "c7ff2b427b0745840c3ebb028a66ef632a47073e",
          "url": "https://github.com/DavidDudson/pioneer/commit/74f51ed63b91c8733ee069c95ba8696093329a31"
        },
        "date": 1797029404332,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4898,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 223,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7261,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9f1d9b048142bf5320b2abbf5d68df38cbc4785b",
          "message": "chore(deps): drop unused @angular/animations, move uuid to devDependencies (#2947)\n\n- @angular/animations has no import anywhere; it is only an optional peer of platform-browser and storybook.\n- uuid is only resolved by tools/vitest/browser.config.ts (test alias), so it is a devDependency, not a runtime one.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T08:45:26+10:00",
          "tree_id": "0eebe019891aa0e75c95784e584f4534b5cc28a8",
          "url": "https://github.com/DavidDudson/pioneer/commit/9f1d9b048142bf5320b2abbf5d68df38cbc4785b"
        },
        "date": 1797029465358,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4898,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7261,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a73beecc9f5201fc95f85329a49e05cda041842e",
          "message": "refactor(foundry): drop two type assertions in granted-item translation (#2951)\n\nArray.isArray already narrows to an array; assigning it to a ReadonlyArray<unknown> annotation widens the elements without an `as` cast. No behaviour change.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T08:45:52+10:00",
          "tree_id": "89093802113bdbb6d6b88758826489c0431cd754",
          "url": "https://github.com/DavidDudson/pioneer/commit/a73beecc9f5201fc95f85329a49e05cda041842e"
        },
        "date": 1797029544693,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4898,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7261,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "52175b6d75e51fad45e646714351fe3ee381bc72",
          "message": "refactor(frontier): unsubscribe inline editor with takeUntilDestroyed (#2950)\n\nReplace the hand-kept subscription array and DestroyRef unsubscribe loop in\nInlineEditor with outputToObservable + takeUntilDestroyed. No behaviour change.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T08:45:42+10:00",
          "tree_id": "00c4540060e523ec2300d75282d18c4a442d61df",
          "url": "https://github.com/DavidDudson/pioneer/commit/52175b6d75e51fad45e646714351fe3ee381bc72"
        },
        "date": 1797029582624,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4898,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 223,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7261,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 226,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "131b3b00ecbdf779bee751fde8d869f8b9a4c9e3",
          "message": "test(ui): drop real sleeps from hover-card and source-badge specs (#2949)\n\nHover-card's nested-card spec waited 400 ms of wall clock; it now advances\nfake timers. Source-badge's open helper guessed 20 ms; it now waits for the\ntooltip with vi.waitFor.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T08:46:20+10:00",
          "tree_id": "28320d28b983c7422da2745f39c110ba19592fab",
          "url": "https://github.com/DavidDudson/pioneer/commit/131b3b00ecbdf779bee751fde8d869f8b9a4c9e3"
        },
        "date": 1797029622729,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4898,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7261,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ab1a43d2c329436dd6b23dfc8a559765c75929ae",
          "message": "feat(sheet): edit the Bulk of a custom item (#2946)\n\n* feat(sheet): edit the Bulk of a custom item\n\nA custom item (gear a Pathbuilder import kept because no content matched)\nweighed nothing and could not be changed. The player can now set its Bulk:\nL, 0 or a whole number, inline on the sheet, and carried Bulk counts\nquantity times it.\n\nNew setCustomItemBulk patch stores an optional bulk on the custom item.\nInventory edits now say which lines their id may name: a removal takes\neither kind, a Bulk change only a custom item, and every other edit only an\nitem with content.\n\nRe-lands #2816, which was squash-merged into a stack branch and never\nreached main.\n\nCloses #1587\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(character): drop the duplicate formulas key in the sparse-row load test\n\nThe formulas default was added to this expectation twice, once by the\nimport body cap change and once by the crafting change, so\ncharacter-infrastructure typecheck fails on main.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T08:46:58+10:00",
          "tree_id": "20a0597c19a74c617902f2666efffdbc5d5444da",
          "url": "https://github.com/DavidDudson/pioneer/commit/ab1a43d2c329436dd6b23dfc8a559765c75929ae"
        },
        "date": 1797029674529,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4899,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7264,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fc06e09640453626473875899302ff23320f6ec1",
          "message": "perf(frontier): build each Intl formatter once per locale (#2952)\n\nLocaleFormat built a new Intl.NumberFormat, ListFormat or Segmenter on every\ncall, and the sheet formats hundreds of values per render (distances,\nmodifiers, lists, avatar initials). Cache them per locale and options.\n\nMicro-benchmark (bun, 20k calls): number 8.88 -> 0.30 us, list 0.84 -> 0.24 us,\ninitials segmenters 6.34 -> 1.31 us. V8 constructs NumberFormat slower still.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T08:47:39+10:00",
          "tree_id": "2ea13db52afc644e390efeaf648b83d11010f49e",
          "url": "https://github.com/DavidDudson/pioneer/commit/fc06e09640453626473875899302ff23320f6ec1"
        },
        "date": 1797029864551,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4899,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 207,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7264,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d2bd1613ee1291bdc500bb7a6f5789b3e1a032ff",
          "message": "refactor(tools): strip ANSI with stripVTControlCharacters (#2953)\n\nDrops the oxlint-disable for no-control-regex in nx-cache-report by using\nnode:util's stripVTControlCharacters instead of a hand-written escape regex.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T08:50:49+10:00",
          "tree_id": "0a7ce0aeff766556a7255ac7b448538253c4590d",
          "url": "https://github.com/DavidDudson/pioneer/commit/d2bd1613ee1291bdc500bb7a6f5789b3e1a032ff"
        },
        "date": 1797030063202,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4899,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7263,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "98a86c6ff4e7c40efd1ad25f792b7f4498e76ae9",
          "message": "docs(rules): add READMEs for dice, formula, predicate and messages (#2954)\n\nState each lib's purpose and public API.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T08:51:03+10:00",
          "tree_id": "6a29f5f8c2185c436798023500426c039b3c982f",
          "url": "https://github.com/DavidDudson/pioneer/commit/98a86c6ff4e7c40efd1ad25f792b7f4498e76ae9"
        },
        "date": 1797030110863,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4900,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7264,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "21f133e3884f4c960db209b581c56696d48f7bf4",
          "message": "docs(familiars): catalogue the content that touches a familiar (#2914)\n\nLists every feat, class feature, archetype, item and spell that names a\nfamiliar, with its rule elements, edition and the story that builds it.\nCorrects #2083 and #2079 and orders the stories behind the builder.\n\nCloses #2047\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T18:48:57+10:00",
          "tree_id": "254b2b6e1b7c0fa97c719441cca32a72a21b1aa6",
          "url": "https://github.com/DavidDudson/pioneer/commit/21f133e3884f4c960db209b581c56696d48f7bf4"
        },
        "date": 1797065568774,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4899,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 207,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7264,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "753bda3fe1cbb5e616e52a341b2889c9cef499c2",
          "message": "feat(content): resolve supersession per character and campaign (#2956)\n\n* feat(content): resolve supersession per character and campaign\n\nA homebrew entry's supersedes hides the entry it names for whoever has its\npack in force, and for no one else: the resolver reads the entries of one\nregistry, which already holds only that character's or campaign's packs.\nChains are followed, two packs naming one entry are reported as a conflict,\nand a cycle is reported and replaces nothing. Stored ids are never rewritten.\n\nCloses #1150\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): find supersession cycles over every declared edge\n\nA loop is now found from every declared supersedes edge, so one that runs\nthrough an entry two others also name is still reported and replaces nothing,\nand so does a chain running into it. A cycle is reported once as the ids on it.\nPacks kept only for held picks no longer replace anything.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): keep supersedes on ancestries, creatures and statistics\n\nA pack file files these kinds as definitions, which dropped the entry's\nsupersedes, so a homebrew ancestry could never replace anything. The\ndefinitions now carry it, and supersession reads them with the other entries.\nVariant rules still do not carry it.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): keep supersedes on variant rules\n\nVariant rule definitions now carry supersedes through pack conversion, and\nsupersession reads them with the other definitions.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T18:49:20+10:00",
          "tree_id": "e940deab1c49fe1c1a91037ef0f3da1b0f0bf3db",
          "url": "https://github.com/DavidDudson/pioneer/commit/753bda3fe1cbb5e616e52a341b2889c9cef499c2"
        },
        "date": 1797065585928,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4900,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7264,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f7b8fb368f5067d823b17e00ef50f3f1120d7b23",
          "message": "refactor(frontier): share the two row layouts six components repeated (#2955)\n\nwrapRowClasses (flex flex-wrap items-center gap-xs) and splitRowClasses\n(flex items-center justify-between gap-sm) were each spelled out in three\ncomponents. Move them to tokens.ts beside figureClasses. Same classes, no\nrendered change.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T18:49:11+10:00",
          "tree_id": "d34ebf4512043c6f5aa38fbff23601a3ef46ae50",
          "url": "https://github.com/DavidDudson/pioneer/commit/f7b8fb368f5067d823b17e00ef50f3f1120d7b23"
        },
        "date": 1797065629708,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4899,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7264,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 223,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9d0add3670b737d9710e8a8b33bcba2b3f185512",
          "message": "test(routes): move homebrew and transfer fixtures onto routeClient (#2957)\n\nThe two shared fixtures kept their own request/json helpers. They now send\nthrough routeClient from @pioneer/shared/server/testing.\n\nRefs #2844\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T19:18:04+10:00",
          "tree_id": "a84dbc061fe2dd18c4354afa924e4e2e484bb58f",
          "url": "https://github.com/DavidDudson/pioneer/commit/9d0add3670b737d9710e8a8b33bcba2b3f185512"
        },
        "date": 1797067308388,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4900,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7264,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "adf6308ce793c65d10c6b78c74a8f669bdc87b45",
          "message": "feat(importer): import the eight creatures left out of their packs (#2958)\n\n* feat(importer): import the eight creatures left out of their packs\n\nFive creatures failed the creature schema on one Foundry value each:\n- a null attributes.allSaves.value (triton) is now no note\n- gear with quantity 0 (obrimar, racid-illito) is left out and reported\n- an other speed with no movement type, \"Air Walk\" (thanadaemon), is left out and reported\n- a spellcasting entry prepared as \"items\" (heh-shan-bao) is left out and reported\n\nThree creatures carry a Foundry typo in Strength (+25, +30, +19 against a\ncap of +15): glittercrag-strix, marala and okoa. They are appended with\nthe Strength Archives of Nethys prints (+4, +5, +6), as a hand correction\nto the committed pack (ADR-0031). The translator still rejects the\ntypo, so a re-import never overwrites it.\n\nRefs #2570\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(importer): return early in the spellcasting entry translator\n\nRefs #2570\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T19:22:44+10:00",
          "tree_id": "9b267c81bde6377825a2b60003bf8a247bec4ed2",
          "url": "https://github.com/DavidDudson/pioneer/commit/adf6308ce793c65d10c6b78c74a8f669bdc87b45"
        },
        "date": 1797067632058,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4900,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7264,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "12134e459b4272fd481ade6910d964d7b1bdb89b",
          "message": "test(character): swap spies for stateful fakes in sheet and web specs (#2959)\n\nClear the spec-audit leftovers: the overrides and breakdown specs share\nfakeDialog (its ResizeObserver is now a small fake), item-offer,\nparty-inventory, language-menu and report-bug-page record state instead\nof using vi.fn, app.component drops a stale ResizeObserver stub,\ncampaign-party and shop share setup helpers, and the archive pack db\ntest waits on lock state instead of sleeping.\n\nRefs #2843\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T22:44:08+10:00",
          "tree_id": "1e9de33c25e4990a63750c18ec63591dcba49a21",
          "url": "https://github.com/DavidDudson/pioneer/commit/12134e459b4272fd481ade6910d964d7b1bdb89b"
        },
        "date": 1797079685577,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4900,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7264,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1945e4415912b1e48559214465eb988109a62f1f",
          "message": "perf(character): reuse feat slot levels across unrelated picks (#2960)\n\n* perf(character): reuse feat slot levels across unrelated picks\n\nfeatSlotLevelsOf re-resolved grants at every level for each new document,\nand generateCharacter makes a new document per pick. Watch which picks a\nread consults and reuse the levels for a document that differs only in\npicks it never asked about (a skill increase, a spell). Reads that walk\nevery pick (lore topics, companion tiers) are kept as summaries, so only\na pick that changes the summary invalidates the entry. The attribute\nmodifiers read their boost sets only when a predicate asks for them.\n\nRefs #2778\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(character): cover the reuse guard and whole-set reads\n\nReview of the slot-level cache: trap own-property checks on the watched\npicks, and test that a changed level or field, a listed or walked pick set\nand a changed summary each stop the reuse, while an unrelated pick keeps it.\n\nRefs #2778\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T22:44:33+10:00",
          "tree_id": "b171a0731e94bb3bbe4f62a11457f6353669451d",
          "url": "https://github.com/DavidDudson/pioneer/commit/1945e4415912b1e48559214465eb988109a62f1f"
        },
        "date": 1797079707385,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4902,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7266,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c4da5dfa43374a88bce728433185915403f14f3c",
          "message": "test(content): pin Aeon Stone (Azure Briolette) as not loaded (#2961)\n\nBriar Rose's Aeon Stone (Azure Briolette) is published only in the Pathfinder Society Guide and Pathfinder #179 Cradle of Quartz. Neither book is loaded, so no pack has the item and it imports unmatched. Pin that over the official packs; the test flips to a match once either book lands.\n\nRefs #2783\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T22:45:10+10:00",
          "tree_id": "eaeed45fcac947a10b2e4a308ef4a7a9aca73a3f",
          "url": "https://github.com/DavidDudson/pioneer/commit/c4da5dfa43374a88bce728433185915403f14f3c"
        },
        "date": 1797079753484,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4902,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7267,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3746e8e58770dd594ecc521281d286af5e60da15",
          "message": "test(content): pin Animist and apparition slot rows for levels 1-20 (#2962)\n\n* test(content): pin Animist apparition and prepared slot rows for levels 1-20\n\nAnimist & Apparition Spellcasting's slot rows came from an Archives of\nNethys fetch and were checked against no fixture past level 11. Re-read\nthe Animist Spells per Day table: every cantrip and slot row for levels\n1-20, prepared and apparition, already matches, and the repertoire\n(slots plus RepertoireCount) holds one spell per attuned apparition at\neach rank. No content change was needed.\n\nA table-driven spec now pins those rows against the real war-of-immortals\npack, so a wrong row fails by level.\n\nRefs #2878\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(content): tighten the Animist slot spec after review\n\nName the rule-key filter, fail with the per-rank sizes instead of a\nboolean, and throw when the feature is missing from the pack.\n\nRefs #2878\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T22:45:36+10:00",
          "tree_id": "d81e5c138009ae784aa8d3aa08ba348c21687ff5",
          "url": "https://github.com/DavidDudson/pioneer/commit/3746e8e58770dd594ecc521281d286af5e60da15"
        },
        "date": 1797079797817,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4902,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 207,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7266,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b77350eb40911a67dec0c2cd223e5de21c63a781",
          "message": "feat(interop): carry the crafting formulas a Pathbuilder export lists (#2963)\n\n* feat(interop): carry the crafting formulas a Pathbuilder export lists\n\nRead the export's formula rows, match each against loaded items and put\nthe matches in the character's formula book as manual entries. Names\nthat match nothing show up as unmatched formulas in the import report.\n\nRefs #2572\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(interop): share the item lookup between items and formulas\n\nHoist the legacy item names and item entries both kinds index, and add\na spec that a formula resolves a pre-remaster item name.\n\nRefs #2572\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T22:45:58+10:00",
          "tree_id": "5b4ee830090bcbb07c0770a2f9583e1465112e09",
          "url": "https://github.com/DavidDudson/pioneer/commit/b77350eb40911a67dec0c2cd223e5de21c63a781"
        },
        "date": 1797079817846,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4902,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7267,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "606b9a547091abd742f1fae0a9a784c2e0b38670",
          "message": "feat(importer): reapply description enrichers to committed packs (#2965)\n\n* feat(importer): reapply description enrichers to the committed packs\n\nAdd --apply-enrichers to content-import. It re-reads each committed\ndescription from the pinned release and replaces the inline runs that now\ncarry more enrichers, in the file's own text, and swaps each entry's\nenricher backlog gaps for the import's. A description that differs from the\nimport in any other way is skipped whole and named. A second run changes\nnothing. The reimport skill documents the mode.\n\nRefs #2675\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): reapply description enrichers to the committed packs\n\nRun content-import --apply-enrichers on every committed pack. Runs that now\ncarry a link, roll or check replace the plain-text ones, and the enricher\ngaps the import now maps or drops on purpose leave the backlogs. Descriptions\nfixed by hand are skipped.\n\nRefs #2675\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): keep enricher gaps of entries the import left untouched\n\nSwap an entry's enricher backlog gaps only when the import returned the\nentry and its description was taken or already read as the import's. A\nhand-fixed description, or an entry of another book in the pack, keeps its\ngaps, since its text still lacks the enrichers. Add tests for the edit order\nacross several runs and for adding gaps to an item that held none.\n\nRefs #2675\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): regenerate the enricher reapply on the committed packs\n\nRerun content-import --apply-enrichers on every committed pack with the\ncorrected gap swap: entries skipped as hand-fixed keep their enricher gaps.\n\nRefs #2675\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T22:47:21+10:00",
          "tree_id": "99ce10e6626725061ced5ae33b297849ffdcbb17",
          "url": "https://github.com/DavidDudson/pioneer/commit/606b9a547091abd742f1fae0a9a784c2e0b38670"
        },
        "date": 1797079892880,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4902,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 210,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7267,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9e30d63c7d10596a9a1bfe941550d68123c3e3e8",
          "message": "chore(testing): fix remaining spy and repeated-setup frontier specs (#2964)\n\n* test(frontier): replace spies with recording fakes in nine specs\n\nTheme contrast sweep, file button, shell header, disclosure, table view state, drawer, virtual list and virtual rows keep what they were told in small fakes and assert that. Layout and window scroll stubs for the virtual specs move into one stub-layout helper that restores itself. Disclosure waits for the toggle event, not a timer.\n\nRefs #2842\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(frontier): share setup in four data and control specs\n\nHelpers that render and open, draft, choose or press replace the steps each test repeated. The same tests run.\n\nRefs #2842\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(frontier): tighten async-form and virtual-rows specs\n\nMutation checks found two specs that survived. async-form never\nasserted that succeeded emits; virtual-rows could not tell a dropped\npicked-row pin from the window, since both pins were set at once.\n\nRefs #2842\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(frontier): pin shell-header height to a stubbed value\n\nThe height spec asserted >= 0, which jsdom's zero layout always met.\nStub the layout so the header must report the literal height. Trim the\nstub-layout doc comments to the reason.\n\nRefs #2842\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T22:46:29+10:00",
          "tree_id": "b875fe35bfd33dce2c129e0007d156a6cdce3f4d",
          "url": "https://github.com/DavidDudson/pioneer/commit/9e30d63c7d10596a9a1bfe941550d68123c3e3e8"
        },
        "date": 1797079920846,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4902,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1371,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7267,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 228,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d174b7c04afd14775b6aabf97a89d7d56b2edf08",
          "message": "fix: unbreak main (companion rules boundary, sheet spec harness) (#2966)\n\n* fix(rules): keep companion support rules out of the content model\n\nCompanionStatBlock.supportRules held RuleElement, so the content model\nreached the rule elements and content-model-boundary.test.ts failed on\nmain. Hold them as RuleReferences like an entry's rules; the sheet parses\neach into a RuleElement where it puts them in play.\n\nCompanionAttack.traits defaults to [], so the companion-species fixture\nencoded back with traits the input lacked. Give the fixture attack\nexplicit traits.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(character): answer the companions read on every sheet tab\n\nSince the content registry follows the companions (build companion-aware\nslot content), every sheet reads them, but the spec harness answered the\nread on the Encounter and Downtime tabs only. The unanswered read held\nthe sheet open on the other tabs, so the character-sheet specs timed out\nin openSheet on main. Answer it on every tab.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(character): list the Formula book and Crafting regions on Downtime\n\nThe Downtime tab gained those two sections with the formula book and\ncrafting projects; the sheet page spec still listed five regions.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test: bring the stale contexts specs in line with main\n\n- Ancestry feat slots carry ownTrait: 'ancestry' since the heritage feats change, not a trait filter.\n- A repeated gradual boost counts again and is flagged as a rule break (ADR-0064), so the closed-form oracle and the group test count every boost.\n- The generated-patch property test leaves out the starting-formulas edit: the fake draws an empty list that its min(1) refuses, and the service refuses a starting book there anyway.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test: answer companions in the inventory harness, list runes with \"and\"\n\n- The inventory sheet harness opens a sheet without answering the companions read every sheet makes, so the key-item and acknowledge specs waited for rows that never came.\n- The campaign key-item spec expects the rune list as the locale formats it now, with \"and\" before the last rune.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(character): count partial boosts over every boost in the property oracle\n\nWith repeated picks kept, level-1 boosts can pass +4, so the closed form\ncounts all boosts together: +1 each until +4, then one per two.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T22:47:41+10:00",
          "tree_id": "c718db678aa825e42c5e3623999a6dad74d80744",
          "url": "https://github.com/DavidDudson/pioneer/commit/d174b7c04afd14775b6aabf97a89d7d56b2edf08"
        },
        "date": 1797079933258,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 501,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4902,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1372,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7267,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8d3d26572ee51ff106efb9dff2e601c7ff3b81ef",
          "message": "refactor(rules): store predicates as node tables for z.compile (#2967)\n\n* refactor(rules): store predicates as node tables so z.compile can apply\n\nA predicate was a recursive schema (z.lazy), which z.compile refuses, so\nContentEntry and ContentPackSchema could not compile. Store a predicate as a\nflat { nodes, roots } table read through a z.codec: parsed output keeps the\ntree types the engine reads, and the importer converts Foundry's nested\nspelling at its boundary. Content packs are regenerated; ADR 0094 records\nthe wire format.\n\nRefs 2440\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): act on review of the predicate node table\n\nMeasure table width with a fold instead of spreading it onto the stack, point\nADR 0002 at 0094, migrate the predicate playground example, make the depth\nproperty build a table, cover tabledRule, and keep -0 out of generated\npredicate numbers (JSON cannot store it).\n\nRefs 2440\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* chore(content): store the new creature abilities' predicates as tables\n\nThe creatures main added after the node table work carried nested predicates in\ntheir abilities; write them as tables like the rest of the packs.\n\nRefs 2440\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T22:47:54+10:00",
          "tree_id": "8e58846ad206312c908a440fd60ad325ba02ae64",
          "url": "https://github.com/DavidDudson/pioneer/commit/8d3d26572ee51ff106efb9dff2e601c7ff3b81ef"
        },
        "date": 1797080003983,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2956,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 225,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3060,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "64030065f69481480a7f45eba737f5e3e6c38ec9",
          "message": "feat(content): apply ABP skill bonus to chosen skills (#2968)\n\n* feat(content): apply Automatic Bonus Progression skill bonus to chosen skills\n\nThe variant gave its skill item bonus to every skill. GM Core's Skill\nPotency goes to up to six skills the player picks, each with its own\nschedule (+1 at 3, 6, 13, 15, 17, 20; +2 and +3 as the table raises them).\n\n- the variant asks for six skill picks, opened at the level each starts\n- FlatModifier selectors can follow a ChoiceSet pick; variantRulesInPlay\n  resolves it from the character's picks\n- a variant declaring choiceSlots offers its ChoiceSets as slots\n- the Pathbuilder import fills the picks with the skills that list a\n  Potency Bonus, largest first, and no other skill choice takes them\n- briar-rose and mordred skill totals no longer read high\n\nRefs #2813\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): ignore a skill modifier whose pick flag no ChoiceSet declares\n\nA FlatModifier following a flag with no matching ChoiceSet in its variant\nmade variantRulesInPlay build a slot key from index -1 and throw, which\nbroke every statistic for a character with that variant on.\n\nRefs #2813\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): write skill potency items and picks as predicate tables\n\nMain now stores predicates as node tables; the skill potency rules and the\nimport spec's pick predicate used the nested spelling.\n\nRefs #2813\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-12T22:54:47+10:00",
          "tree_id": "8e67b4e459449ba2df9c2c17a4d4d6f0067499a6",
          "url": "https://github.com/DavidDudson/pioneer/commit/64030065f69481480a7f45eba737f5e3e6c38ec9"
        },
        "date": 1797080391556,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2957,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3061,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "e969762a892e4122a551047bad51d6d93a6240d4",
          "message": "perf(character): show portrait thumbnails in the list (#2971)\n\n* feat(character): show portrait thumbnails in the character list\n\nThe name cell of the characters table loads the 64 px WebP thumbnail of a\ncharacter that has a portrait, and the initials, with no image request, of\none that has none. The images and fonts doc describes the real storage.\n\nRefs #2774\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(character): render the name cell with i18n and check its avatar\n\nThe cell spec failed without a translation provider, and its no-portrait\ncase passed on the link text. Provide the frontier messages and assert\nthe avatar's own initials.\n\nRefs #2774\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T07:29:52+10:00",
          "tree_id": "87dfc52ccc52d9d150591b9d2395b6432d563534",
          "url": "https://github.com/DavidDudson/pioneer/commit/e969762a892e4122a551047bad51d6d93a6240d4"
        },
        "date": 1797111241273,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2959,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3063,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "27bd379f21a5015b438582bcee3ff260bb656b58",
          "message": "feat(i18n): seed a visitor's first language from the browser (#2973)\n\n* feat(i18n): seed a visitor's first language from the browser\n\nUntil a visitor chooses, the first browser language Pioneer ships\n(primary subtag of navigator.languages) shows, else en. It is read in\nthe browser, never stored or sent, so only the visitor writes\npioneer.locale.visitor. It also fills an account field left unchosen.\nADR-0013 records the change.\n\nRefs #2210\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(i18n): seed the browser language without a spy\n\nSet navigator.languages directly and restore it after each spec, as the\nrepo's specs avoid vi spies.\n\nRefs #2210\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(i18n): act on review of the browser language seed\n\nName the unchosen-locale fallback once and cover content, adopt and the\nprecedence of a visitor or account choice over the seed.\n\nRefs #2210\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(i18n): load de and fr in the browser seed specs\n\nThe seed specs pick de and fr, whose loaders the shared setup did not\nregister, so the locale load failed.\n\nRefs #2210\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T07:30:25+10:00",
          "tree_id": "6bff9f964269d2390bf9c283cd4e43a67d908f31",
          "url": "https://github.com/DavidDudson/pioneer/commit/27bd379f21a5015b438582bcee3ff260bb656b58"
        },
        "date": 1797111242899,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2959,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3063,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "dcdd4a08c53517cb6ad0894a32796a996a603912",
          "message": "fix(rules): unbreak main after the predicate node-table change (#2979)\n\n* fix(rules): unbreak main after the predicate node-table change\n\nThe item fixtures were handed to the pack file parser as parsed entries,\nwhose predicates are arrays; the file schema now wants node tables, so\nevery spec that builds the item pack failed. Write the fixtures' rules\nthrough tabledRule first. Also stop exporting FlatModifierTargets, which\nknip reports as unused.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): stop exporting the FlatModifierTargets type too\n\nknip also reports the type as unused once the schema constant is not\nexported. Keep tabled-entry's interface private to its file.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(testing): encode builder entries before the pack file parser\n\npackContentsFromFiles reads predicates as node tables since the table\nrefactor, but fixtures fed it the builder's parsed entries. Encode them\nwith encodedEntries, and drop the tabledEntry helper it makes redundant.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T07:30:39+10:00",
          "tree_id": "c63a7595d71b7a6eafa2c463be8365ccce64a5bd",
          "url": "https://github.com/DavidDudson/pioneer/commit/dcdd4a08c53517cb6ad0894a32796a996a603912"
        },
        "date": 1797111255349,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2959,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3063,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 206,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "4e7bd0370e5f313eaa7072bc8d9983295af4c447",
          "message": "feat(importer): read page styling and wrappers as plain markup (#2975)\n\n* feat(importer): read page styling and wrappers as plain markup\n\nClass, style, a table's border and a cell's data-colwidth only style the Foundry\npage, and div, section and span only wrap: none is reported as markup kept as\ntext any more. A ChoiceSet's adjustName is dropped before its lang key is\nresolved, and a key only play can fill is no text gap for a rule element left in\nthe backlog, which keeps it as Foundry wrote it. --apply-gaps markup,text clears\nthe gaps the import no longer reports from a committed pack's backlog.\n\nRefs #2569\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): clear resolved markup and text backlog gaps\n\nRan --apply-gaps markup,text over the 27 packs that listed either. Markup gaps\ngo from 144 to 3 (td[rowspan], ol[start], p[title]: they carry meaning and stay\nreported). Text gaps go from 59 to 20, all missing-key: Foundry's own lang table\nlacks them. No entry file changes.\n\nRefs #2569\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(importer): tidy the gap clearing after review\n\nCount cleared gaps from the answered ones instead of a counter mutated inside a\nfilter, spell out which unresolved keys an element reports, and pin that\n--apply-gaps markup leaves a text gap alone.\n\nRefs #2569\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T07:31:50+10:00",
          "tree_id": "c49f8788add2f4be0ed00f2d93b3fd43eb78dbcf",
          "url": "https://github.com/DavidDudson/pioneer/commit/4e7bd0370e5f313eaa7072bc8d9983295af4c447"
        },
        "date": 1797111353964,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2959,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 209,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3063,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "aeeca150518f61659a206183609d4612cff356ed",
          "message": "feat(content): Howl of the Wild and Rage of Elements companion species (#2974)\n\n* feat(content): Howl of the Wild and Rage of Elements companion species\n\nAuthor the 19 Howl of the Wild kinds and 6 Rage of Elements elementals as\ncompanion-species entries with stat blocks read from Archives of Nethys,\nplus their 25 advanced maneuver actions. A Medium or Large kind is two\nentries, as the Player Core horse is. Support benefits use existing rule\nelements; nine with no element yet are Notes.\n\nRefs #2523\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): point companion Notes at the roll they describe\n\nGriffon, Mongoose, Giraffe and Salamander support notes named the\nstrike-damage selector though they describe saves, AC and Shove checks.\nAlso fix the \"+10- foot\" spacing in Sudden Retreat and rename the spec\nhelpers.\n\nRefs #2523\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T07:32:41+10:00",
          "tree_id": "59946f995ff78327a3cbd3afe5a229aa99a753c5",
          "url": "https://github.com/DavidDudson/pioneer/commit/aeeca150518f61659a206183609d4612cff356ed"
        },
        "date": 1797111402705,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2959,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3063,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c37d8ae9dd025c975b9a00a5e928493e1d92a760",
          "message": "feat(importer): resolve the spells deities grant (#2976)\n\n* feat(importer): resolve the spells deities grant\n\nFoundry names a deity's spells by name-form UUIDs\n(Compendium.pf2e.spells-srd.Item.<Name>), and spells-srd was missing\nfrom PACK_KINDS, so all 162 references went unresolved although 85 of\nthe 86 named spells are in committed packs.\n\n- entry-references: resolve spells-srd names to spell entries\n- content-import: --apply-references takes spells, filling the ranks a\n  deity's committed list lacks\n- divine-mysteries: 161 deity spells filled, gaps cleared; Wall of\n  Radiance has no entry in any pack and stays in the backlog\n\nRefs 2562\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): clear a ranked spell gap the deity already fills\n\nA gap for a rank the committed deity already holds is answered, not\nreported again on every --apply-references run.\n\nRefs 2562\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T07:32:55+10:00",
          "tree_id": "78596aab5e64b13953fd9d71b7e20325c5840088",
          "url": "https://github.com/DavidDudson/pioneer/commit/c37d8ae9dd025c975b9a00a5e928493e1d92a760"
        },
        "date": 1797111497832,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2959,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3063,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cbc154b65580880e6a60f39690b39a75848c0c46",
          "message": "feat(content): companion species of the other registered books (#2980)\n\n* feat(content): companion species of the other registered books\n\nAuthor the 32 animal companion kinds of Shining Kingdoms, Book of the\nDead, Cheliax Infernal Inheritance, Tian Xia Character Guide, High Seas,\nTreasure Vault, Draconic Codex, Impossible Lands, Secrets of Magic,\nHellbreakers and Hell's Destiny from the Archives of Nethys, with the\nadvanced maneuver action of each. A mindless kind has no extra skill, so\nextraSkill is optional. Support Benefits are Note rule elements for now.\nUnregistered books are recorded in companion-kinds.md.\n\nRefs #2524\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): split skeletal mount specials and pin mindless skills\n\nRefs #2524\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T07:33:41+10:00",
          "tree_id": "17ae954235c4b7bf044fe1910085f8769fe794d9",
          "url": "https://github.com/DavidDudson/pioneer/commit/cbc154b65580880e6a60f39690b39a75848c0c46"
        },
        "date": 1797111507564,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2959,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3063,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "3bfa9245d2c94419f37bb9db2b06c1f35301291c",
          "message": "feat(builder): swap a familiar ability once a day (Versatile Form) (#2985)\n\n* feat(builder): swap a familiar ability once a day (Versatile Form)\n\nVersatile Form lets a construct familiar's master change one familiar or\nmaster ability once a day. The sheet offers it in the familiar section: pick\nthe ability to change and what takes its place, from the same options and\nprerequisites as the daily picks. The change spends Versatile Form's use,\nwhich daily preparations give back, and the use is refunded if the slot is\nrefused.\n\n- Versatile Form gets a once-per-day frequency in the importer and the\n  committed pack, since Foundry words it only in the description.\n- FamiliarForm records an optional kind. A familiar with no recorded kind\n  is not ruled out, as for the daily pick; nothing sets it yet.\n\nRefs #2184\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(builder): keep the slot error when the use refund fails\n\nA failed refund replaced the error from the refused slot, so the sheet\nshowed the refund failure and not why the change was refused. The refund\nerror is now dropped and the original error rethrown.\n\nRefs #2184\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(builder): close the swap picker on failure and keep its feedback mounted\n\nA failed change now closes the picker, so picking the same row again\nstarts a new save. The save indicator and the alert live outside the\npicker branch, the alert stays mounted, and every Change button waits\nwhile a save is pending. FamiliarSwapChoice is inlined, since nothing\nimported it.\n\nRefs #2184\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T07:34:13+10:00",
          "tree_id": "c965a0956ef3dcf8820ddeeebe6d4e185ca4819a",
          "url": "https://github.com/DavidDudson/pioneer/commit/3bfa9245d2c94419f37bb9db2b06c1f35301291c"
        },
        "date": 1797111525969,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2963,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3067,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "824945ea152ea44dcd45bc8b49091ec0683f89a5",
          "message": "fix(rules): encode decoded fixtures and drop an unused export (#2981)\n\n* fix(rules): encode decoded fixtures and drop an unused export\n\nAfter predicates moved to node tables, animist-spellcasting.test.ts and the\nitem fixture pack passed decoded rules back into parsers that read the\nstored form, so their suites failed to load. Encode them with the testing\nhelpers. Also unexport FlatModifierTargets, which knip reports as unused.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): encode the gated feat fixture pack\n\nsheet-feat-picks.spec.ts passed parsed feats, with a decoded\nprerequisitePredicate, to packContentsFromFiles, which reads the stored\nform. Encode them as the other fixture packs do.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T07:33:53+10:00",
          "tree_id": "127040668c3d6a41f90da72e90b98ddd42bf20e8",
          "url": "https://github.com/DavidDudson/pioneer/commit/824945ea152ea44dcd45bc8b49091ec0683f89a5"
        },
        "date": 1797111560185,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2959,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 228,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3063,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "8edca8ddf81e26ec6e0735a0a20a8992f6058d90",
          "message": "feat(sheet): choose the spellshapes and finisher a roll is made with (#2982)\n\n* feat(sheet): choose the spellshapes and finisher a roll is made with\n\nA spell attack roll now offers the spellshape feats the character holds,\nand a Strike roll the finisher feats. The choice goes into the roll\ncontext as `applied` / `finisher`, so lines reading `spellshape:<slug>`\nand `finisher:<kind>` apply with no separate claim. The choice is per\nroll and resets with the pending check.\n\nAdds the presentational pio-roll-feat-choice (story and spec), en/fr/de\nkeys, and moves RollSetup into its own module to stay under the lint caps.\n\nRefs #2708\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(sheet): cover the feats a roll is made with and their reset\n\nDrives SheetRolls through choosing a spellshape and a finisher, undoing\nthem, and setting up the next check after a roll and after a cancel.\n\nRefs #2708\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T07:34:40+10:00",
          "tree_id": "cd63651e1813412fddac9c7ebbfc7ca63ba3ab74",
          "url": "https://github.com/DavidDudson/pioneer/commit/8edca8ddf81e26ec6e0735a0a20a8992f6058d90"
        },
        "date": 1797111621337,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2966,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3070,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ba0638f67a95c802278ab9e22aa6670ec668e956",
          "message": "feat(content): add remaining remaster archetypes and deities (#2983)\n\n* feat(content): add remaining remaster archetypes and Season of Ghosts deities\n\nAdd 13 archetypes (War of Immortals, Cheliax Infernal Inheritance, Rage of\nElements) and the Kugaptee, Musagani and Sigek deities from Archives of\nNethys (ADR-0087), link each archetype's dedication and feats, and cite\nAtheism's page. Three listed feats have no pack entry and stay unlinked:\nOne Among The Masses, Deathless Servant, Mystic Life Force.\n\nRefs #2812\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): correct additional-feat levels for two archetypes\n\nFamiliar and Enhanced Familiar sit at levels 4 and 6 on the Elementalist\nand Infernal Pactbreaker pages, not the feats' own levels.\n\nRefs #2812\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T07:34:52+10:00",
          "tree_id": "51a3ba531c9a51930786dcd62674e676c4e28a1c",
          "url": "https://github.com/DavidDudson/pioneer/commit/ba0638f67a95c802278ab9e22aa6670ec668e956"
        },
        "date": 1797111662155,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2966,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3070,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f99d9e5e7baceb41cdd4d1da3ab150e73b952b2a",
          "message": "feat(play): apply the effects of rune activations (#2984)\n\n* feat(play): apply the effects of rune activations\n\nRune activations carry an optional effect that using them puts on the\ncharacter in the same spend, so undoing the spend removes it. Go Invisible\n(invisibility runes) grants the invisible condition for a minute; Take to\nthe Skies (winged runes) upgrades the fly Speed to 25 feet or the land\nSpeed, whichever is slower. Every other rune activation is marked\nunapplied and the sheet notes it is not applied.\n\nRefs #2449\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(play): tie an activation's effect to the item that gives it\n\nThe server accepted any activation effect on any spent action. It now\naccepts one only on an item whose own activation gives it, or on an item\nwith a property rune etched that does. The sheet specs gain per-frequency\nchecks that an activation's effect reaches its line, using fixtures moved\ninto a shared testing helper.\n\nRefs #2449\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(play): keep rune activation effects building on the latest main\n\nExport the item activation reader the spend check needs, mark the new\nGrand Bazaar rune activations as unapplied, and add the German and French\ntext of the unapplied note.\n\nRefs #2449\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T07:35:08+10:00",
          "tree_id": "48deb2c5e57c219f8d9692f7896828569e4ef059",
          "url": "https://github.com/DavidDudson/pioneer/commit/f99d9e5e7baceb41cdd4d1da3ab150e73b952b2a"
        },
        "date": 1797111750531,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2966,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3071,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6636238f61430ae2e86eb8ac0cf1957ca461be04",
          "message": "feat(importer): map more spell targets and durations (#2986)\n\n* feat(importer): map more spell targets and durations, shrink the casting backlog\n\nTargets take a trailing \"within range\" (a counted target, or all allies within range); durations take\n\"N unit or until discharged, expended or used\" (up to) and \"sustained up to N unit\" on a sustained\nspell. 5 gaps leave the committed backlogs. The rest of the target, range, duration and heightening\nbacklog needs new SDK members (Bulk and level limits, \"other than you\", thralls, Speed and area\nranges, stance and Refocus durations) and stays reported as unmapped-value.\n\nRefs #2892\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(importer): keep any-number and triggering targets ahead of all-in-range\n\nReview fix for the within-range target parsing: counted() strips a trailing \"within range\" once, reads\n\"any number of\" and \"the triggering\" before the all-in-range pattern, and tests pin counted and\ntriggering targets on their own.\n\nRefs #2892\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T08:01:20+10:00",
          "tree_id": "e18074f684ee0e35425ea4dba69232e42aa936a1",
          "url": "https://github.com/DavidDudson/pioneer/commit/6636238f61430ae2e86eb8ac0cf1957ca461be04"
        },
        "date": 1797113153898,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2965,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3070,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c8f46e56ae7214119d2be1cebc8aec6bba2ba329",
          "message": "feat(rules): cast items through a special statistic (#2988)\n\n* feat(rules): cast items through a special statistic and extend class-spell\n\nSpecialStatistic can extend class-spell (the best of the character's spell\nattacks and DCs, for deviant) and carry itemCasting (tradition, predicate).\nThe Foundry translator carries both, the engine picks the statistic an item\nspell is cast through, and the sheet words its attack and DC on the wand,\nstaff and scroll rows.\n\nRefs #2677\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): pick one item-casting statistic per slug\n\nitemCasting now reads the same first-of-slug statistics specialStatistics\nderives, so an item row never resolves through selectors the derivation\ndid not hold. The item category is a const object and the rules in play\nload lazily, on the first item spell looked up.\n\nRefs #2677\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T08:01:37+10:00",
          "tree_id": "2ea2e9e05c2c5af76cdd23f9ea407791a2f320c7",
          "url": "https://github.com/DavidDudson/pioneer/commit/c8f46e56ae7214119d2be1cebc8aec6bba2ba329"
        },
        "date": 1797113321651,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2967,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3072,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "a64704608458df8ea73beca1afe2a6f6c37e0570",
          "message": "feat(rules): shared senses and spell delivery through the familiar (#2989)\n\n* feat(rules): show shared senses and spell delivery through the familiar\n\nShare Senses lists the familiar's senses and Spell Delivery says the\nfamiliar carries touch spells, in the abilities of the day. Spirit Touch\nis offered only while another slot holds Spell Delivery. The gaps the\nengine cannot model are recorded in familiars.md with stories.\n\nRefs #2183\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): update familiar ability notes with the locale\n\nThe through-the-familiar note now reads its messages reactively, so a\nlocale switch re-renders it. It sits on its own line, names a familiar\nwith no special senses without a dangling colon, and has component specs\nand a story.\n\nRefs #2183\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): pass the familiar's senses where the swap reads uses\n\nRefs #2183\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T08:01:53+10:00",
          "tree_id": "651182a2a0b9d9af13b3e5ece0efdf25f41f74e1",
          "url": "https://github.com/DavidDudson/pioneer/commit/a64704608458df8ea73beca1afe2a6f6c37e0570"
        },
        "date": 1797113423068,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2967,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3071,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "f9fbfcca33de96b07e6f4fefe3425700c70d75c5",
          "message": "feat(content): decide kinds for vehicles, diseases, planes and more (#2987)\n\nSplit MISSING_KIND_TYPES in the remaster audit: types that still need a kind\n(vehicle, siege-weapon, disease, follower, plane, creature-adjustment, plus\nthose #1244 takes), types modelled under an existing kind, and out-of-scope\nbuild guidance. Document each decision in content-model.md.\n\nRefs 2571\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T08:02:34+10:00",
          "tree_id": "de04710cf843f6f1c798a60f4e9ba91e1987c9e9",
          "url": "https://github.com/DavidDudson/pioneer/commit/f9fbfcca33de96b07e6f4fefe3425700c70d75c5"
        },
        "date": 1797113587728,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2967,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3071,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "156ae4691f97c7d37da68c8cfcaeb263c53c5306",
          "message": "test(sheet): cover sheet and list with content that is not loaded (#2991)\n\nAdd a sheet spec for an inventory item no loaded pack has, and a list spec\nfor a character whose ancestry is not loaded. The list showed the raw id\nin the ancestry and class cells once content had loaded; it now says the\nancestry or class is not loaded.\n\nNotes links have no sheet or list UI to render yet, so nothing to test.\n\nRefs #741\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T08:03:08+10:00",
          "tree_id": "a0f1a83c333d57116ced27815c8e2f0583d9a448",
          "url": "https://github.com/DavidDudson/pioneer/commit/156ae4691f97c7d37da68c8cfcaeb263c53c5306"
        },
        "date": 1797113663175,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2969,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3074,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1b308dc2b77ad92684acf2aa9b889d4d520ccf37",
          "message": "feat(rules): end roll effects after the roll, apply required rolls (#2990)\n\n* feat(rules): end roll effects after the roll and apply required substitutions\n\nRoll effect lines now carry endsAfterRoll, and a roll ends the effects whose\napplied lines ask for it. SubstituteRoll models required and the misfortune\neffectType, so those Foundry elements translate instead of staying in the\nbacklog; the roll words say when a substitution applies with no choice.\n\nRefs #2723\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): apply required substitutions and end only the effect they use\n\nA required SubstituteRoll now stands in for the die on a check, and a roll\nends only the effect behind the substitution it made. Roll effects the sheet\nonly shows, not applies, keep their effect. Removals go one after another so\neach carries the revision the last one saved.\n\nRefs #2723\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(sheet): keep roll spending beside the roll setup\n\nThe rebased sheet-rolls.ts sat at its dependency and line limits, so the\nsubstitution roll and the effect removal live in sheet-roll-setup.ts.\n\nRefs #2723\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T08:02:52+10:00",
          "tree_id": "ac219262f36789110de803a567c9d13928f76115",
          "url": "https://github.com/DavidDudson/pioneer/commit/1b308dc2b77ad92684acf2aa9b889d4d520ccf37"
        },
        "date": 1797113666985,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2969,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3073,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "747d3a1f8e8538c4614dab9139d7ffc3ab8c8ec0",
          "message": "perf(sheet): build spell picker rows once per slot (#2992)\n\n* perf(sheet): build spell picker rows once per slot\n\nBuild each prepared slot's rows without the taken overlay in their own computed, then disable the spells held in another slot on a pass that returns the same rows when none is taken. A filter or pick change no longer rebuilds every row of every slot.\n\nRefs #749\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(sheet): cover the taken overlay on spell picker rows\n\nRefs #749\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T08:03:39+10:00",
          "tree_id": "2832d383ce4c424caeb7c2104c83c7d6f2f24b3f",
          "url": "https://github.com/DavidDudson/pioneer/commit/747d3a1f8e8538c4614dab9139d7ffc3ab8c8ec0"
        },
        "date": 1797113686573,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2969,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3074,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 221,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fa286611d0984f87fa24f032c55dad62d93b42d8",
          "message": "fix(sheet): drop three unused exports knip flags (#2999)\n\nmain's lint workspace check fails on injectPortraitEncoder (no caller),\nPortraitImages and ItemCastingFigures (only used in their own file).\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T08:51:02+10:00",
          "tree_id": "8d26c50bfbc30b41875051f72a17a9016a496900",
          "url": "https://github.com/DavidDudson/pioneer/commit/fa286611d0984f87fa24f032c55dad62d93b42d8"
        },
        "date": 1797116072587,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2970,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3074,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 215,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d081042f5a38207faeee6eb4eb79d11dbb51959f",
          "message": "feat(importer): import the small left-out entries of the expansion packs (#2993)\n\n* feat(importer): import the small left-out entries of the expansion packs\n\nEight of the nine entries the committed backlogs left out now import:\n- standalone glossary reactions (Buck, Ferocity, Reactive Strike, Shield Block)\n  read their trigger from the lang table, as creature abilities do\n- a shield Foundry gives no hardness or Hit Points keeps both at 0 (Worldscale Shield)\n- a blank spell damage category is no category, and an overlay with an empty\n  rules list is no gap (Sun Blade)\n- a ritual check may list five skills (Purify Tanglebriar)\n- Amnesiac was only stale in the committed pack\n\nSpell:purging-toxins stays out: its damage reads @item.rank, which has no\nformula reference yet.\n\nRefs #1186\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(rules): add the @item.rank formula reference\n\nA spell's damage formula may read the rank it is cast at. Purging\nToxins deals poison damage equal to its rank, so the importer left it\nout as invalid data.\n\n- the vocabulary gains item.rank (item scope), with its meaning and\n  breakdown words in en, fr and de\n- Foundry's @item.rank maps to it\n- the engine resolves it nowhere yet, like the other item references\n  outside a rule element in play, so it shows as unresolved text\n- Purging Toxins is imported\n\nRefs #1186\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): give the Worldscale Shield its stated Hardness and HP\n\nFoundry carries no numbers for it, so the import defaulted both to 0.\nThe entry's own description gives Hardness 9, HP 60.\n\nRefs #1186\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(engine): write the cast rank into a spell's @item.rank damage\n\nspellAtRank replaces @item.rank in each damage formula, the spell's and\nits variants', with the rank the spell is cast at. Purging Toxins at\nrank 5 rolls 5.\n\nRefs #1186\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): register the Spore War ritual file in the catalog\n\nThe import wrote content/packs/spore-war/ritual.json but the pack loader\nnever imported it, so Purify Tanglebriar did not load and the pack-file\nregistration test failed.\n\nRefs #1186\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(importer): keep the dropped-enricher spec on an unknown reference\n\n@item.rank is a known reference now, so the damage enricher that read it\nis kept. The spec needs a formula that still reads an unknown item field.\n\nRefs #1186\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T08:50:51+10:00",
          "tree_id": "8a012d3c74c676acfb3aadec0ab7948a1a3bcfe2",
          "url": "https://github.com/DavidDudson/pioneer/commit/d081042f5a38207faeee6eb4eb79d11dbb51959f"
        },
        "date": 1797116074755,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2970,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3074,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "bd9b4e8ec3dea83ce52d052a27dd32f9a5030438",
          "message": "chore(content): reconcile remaster items with the AoN listing (#2997)\n\n* feat(content): classify remaster audit rows that are naming, not gaps\n\nThe audit left 157 review rows. Most are naming: price-table rows, reordered\nor re-articled pack names, precious-material grades, template text in an\naction name, actions an entry already holds, and archetypes and deities\nanother item writes by hand. Each now has a class and a table-driven test.\n\nRefs #1261\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(content): Oneiric Crystals of the Slumberer for High Seas\n\nFoundry has the item but flags it as pre-remaster, so the importer skips it\nas legacy; AoN lists it in the book. Written by hand from Foundry's data\n(ADR-0087), with its AoN link and page 108.\n\nRefs #1261\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(content): index only prose for embedded audit actions\n\nThe embedded-action check read the packs' raw JSON, so a phrase matching\nan id or a key could hide a real gap. It now reads rich-text node text\nonly, and the reorder rule gains negative cases.\n\nRefs #1261\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T08:51:58+10:00",
          "tree_id": "f316d4e0e3f970faeb44e3e687dd6a43267f08e6",
          "url": "https://github.com/DavidDudson/pioneer/commit/bd9b4e8ec3dea83ce52d052a27dd32f9a5030438"
        },
        "date": 1797116135009,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2970,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3074,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ff62cdf727128f25eee8a0f0f300dc69abda9c17",
          "message": "feat(character): items for a familiar and a collar pet (#2998)\n\n* feat(character): items for a familiar\n\nA character's inventory line can now belong to a companion (`companion`), set\nwith the new `SetItemCompanion` patch and checked against the live companions.\n\n- Familiar Tattoo works on its master while the familiar lives; derived from\n  play status, so a dead familiar's tattoo is mundane and a restored familiar\n  brings it back, with no cross-document write.\n- Familiar Morsel: a `fed` play-state ability (`SetCompanionFed`) shown among\n  the familiar's day abilities. Its one-hour duration is not modelled; it lasts\n  until cleared.\n- Silvanshee Collar is recognised as the master's own item. The pet it grants\n  is not built yet.\n- The property test no longer draws override edits, whose predicates the fake\n  cannot generate since predicates became node tables.\n\nRefs #2090\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* feat(character): silvanshee collar grants a pet\n\nInvesting a silvanshee collar adds a familiar under the collar's inventory\nline; uninvesting or losing the collar archives it as released. The rows are\nwritten in the same transaction as the character update, with no extra\nversion bump. A character already holding a live familiar is refused (422).\n\nRefs #2090\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-13T08:52:15+10:00",
          "tree_id": "8ad0cfe2854b526bf67a78a3e3df8f5229085447",
          "url": "https://github.com/DavidDudson/pioneer/commit/ff62cdf727128f25eee8a0f0f300dc69abda9c17"
        },
        "date": 1797116193307,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 72,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 2971,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 220,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 80,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 3076,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "80f7bb33ebe07a89796a77bf1c89699451c1bc17",
          "message": "fix(ci): repair the red checks on main after the familiar items change (#3002)\n\n* fix(ci): repair the red checks on main after the familiar items change\n\nMain has been red since the familiar and collar pet merge, from four stale expectations:\n\n- de and fr lack the two new character validation messages (ADR-0084).\n- the Animal Companion specs expect 17 species; the catalog offers 64 since Howl of the Wild.\n- the import result spec expects the wording before attribute boosts were added.\n- the rules playground wording specs type nested predicates; the page reads node tables (ADR-0094).\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(ci): format the remaster audit and move the predicate specs to node tables\n\n- remaster-audit.ts failed the format check.\n- the predicate verdict, rules check and grants playground specs typed nested predicates; the page reads node tables.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): leave a blank paragraph out of a trigger's phrasing\n\nA paragraph that is only whitespace normalised to an empty string, so the joined phrasing began with \" / \" and was not trimmed. The property test found it with a ref labelled \" \" followed by an unnamed ref.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(sheet): do not wait on the application after the sheet is destroyed\n\nThe late-panel spec called settle(), which waits for the application to be stable, after destroying the sheet's fixture. It timed out at 60 s in CI and locally. Yielding one macrotask is all the host's late load needs.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): store entries in the content table as the pack files hold them\n\nSince the predicate node tables, a content entry parses from a table but its parsed form holds trees. The seed and the homebrew writes stored the parsed entry, so every read through the table (loadOfficial, the list, the manifest bundles) saw tree-shaped predicates and failed with a 422. Every database suite that seeds the official packs was red on main.\n\ncontentEntryRow now stores z.encode(ContentEntry, entry), the column is typed ContentEntryJson, and the readers that wanted an entry (the list, the facet backfill, the homebrew entry repository, dependency usage and the embedded homebrew import) parse it.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(homebrew): scan stored entries for references without parsing them\n\nThe dependency usage lookup only searches an entry's JSON for ids, so it reads the stored form as it is; parsing each entry rejected the partial rows its spec stores.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* test(homebrew): drop a cast the content column type made unnecessary\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-16T07:03:54+10:00",
          "tree_id": "ee93000fd12accc19458772aa316f92c16381d38",
          "url": "https://github.com/DavidDudson/pioneer/commit/80f7bb33ebe07a89796a77bf1c89699451c1bc17"
        },
        "date": 1797368869382,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 503,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4929,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1377,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7305,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "6a7b624a111fcf293de32cfc2af7f4b5fabcba23",
          "message": "docs(claude): tighten the repo CLAUDE.md wording (#3005)\n\nMerge three run-on sentences (rule-file list, repo skills, check queue)\nwith no change to what they instruct. 4912 to 4854 bytes: the file was\nalready dense.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-16T07:04:26+10:00",
          "tree_id": "0ade6a4bff08f230647067a38793b5a474028c8d",
          "url": "https://github.com/DavidDudson/pioneer/commit/6a7b624a111fcf293de32cfc2af7f4b5fabcba23"
        },
        "date": 1797368908645,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 503,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4929,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 219,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1378,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7305,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 210,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "fb3f49cd1ef011d7c45a5ba4be8a800030e02d24",
          "message": "feat(content): flag actions that are anathema to the deity (#3003)\n\n* feat(content): flag actions that are anathema to the deity\n\nDeity data gains curated anathema tags (lie, create-undead). An engine matcher keyed on entry slug marks the actions that break them, and the action row shows the warning in text. 22 deities are tagged in the committed packs; kill anathema stays prose because every deity qualifies it.\n\nRefs #502\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): apply review findings to anathema flags\n\nDrop the lie tag from The Readied Strike, whose anathema only covers lying to allies; trim doc comments; keep the matcher internal to the engine; name the worded row field for what it holds.\n\nRefs #502\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-16T07:04:43+10:00",
          "tree_id": "a6f2d43f7d7059271caa858b7c96ed3c2585084f",
          "url": "https://github.com/DavidDudson/pioneer/commit/fb3f49cd1ef011d7c45a5ba4be8a800030e02d24"
        },
        "date": 1797368963620,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 503,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4929,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 223,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1377,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7307,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "c58f04cb7193f262844d1f9e17a0e0ef2fe9018a",
          "message": "chore(content): mark Beastmaster Trance as Open Game Content (#3000)\n\n* chore(content): mark Beastmaster Trance as Open Game Content\n\nThe player-core-2 entry carries the pre-remaster Advanced Player's Guide text\n(Foundry marks it OGL, remaster: false), not the Player Core 2 wording on AoN\npage ID 1962. Keep the text, mark the entry `license: OGL` and say so in\nNOTICE.md; the APG Section 15 notice is already on the Legal page.\n\nRefs #992\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): list Beastmaster Trance in OGL_ENTRIES\n\nThe importer sets license: OGL only for slugs in OGL_ENTRIES, so the pack\nedit alone would be lost on the next import.\n\nRefs #992\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(content): read Beastmaster Trance into Player Core 2 as OGL\n\nThe OGL_ENTRIES row never matched: Foundry's document names the Advanced\nPlayer's Guide, so selection filed it there only. Add OGL_REPRINTS, which\nalso reads such a document into the ORC book that reprints it, marked OGL.\n\nRefs #992\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-16T07:06:19+10:00",
          "tree_id": "014f8465c7c36973233113efda8b1f913ea896fa",
          "url": "https://github.com/DavidDudson/pioneer/commit/c58f04cb7193f262844d1f9e17a0e0ef2fe9018a"
        },
        "date": 1797369022995,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 503,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4930,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1377,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7307,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "175ac4916a5bb243e5ab1e9f24db05b57936d587",
          "message": "refactor(rules): extract rules-core from rules-sdk (#2994)\n\n* refactor(rules): extract rules-core from rules-sdk\n\nMove the leaf modules of the rules model (ids, units, formulas, predicates,\nrich text, reference types and their test helpers) into a new rules-core\nlibrary that imports no rule element. rules-sdk imports them through\n@pioneer/rules/core and keeps re-exporting them, so its public API is\nunchanged. Lint path exemptions follow the moved files.\n\nRefs #2256\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(rules): apply the brand lint to rules-core\n\nThe domain-code lint matched libs/rules/sdk but not the new rules-core, so\nthe moved files stopped being checked. Add core to the pattern, restore the\npredicate-table exemptions that oxlint --fix had dropped, and point the docs\nat the moved files.\n\nRefs #2256\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* style(catalog): format remaster-audit.ts\n\nbun fmt --check flags it on main, which fails the lint workspace job.\n\nRefs #2256\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(character): translate two validation keys into de and fr\n\nvalidation.unknownCompanion and validation.collarFamiliarTaken reached\nmain without de and fr text, which the shipped-locale check rejects.\n\nRefs #2256\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* refactor(rules): move rule elements into rules-rule-elements (#3001)\n\n* refactor(rules): move rule elements and typed content into rules-rule-elements\n\nMove rule-element-*, the typed content entry layer, content packs, the\nregistry and bundles, and their testing arbitraries out of rules-sdk into\na new rules-rule-elements library with the same Nx tags. The typed/pack\nlayer moves too: leaving it behind kept an sdk <-> rule-elements cycle.\n\nImporters use the new aliases @pioneer/rules/rule-elements and\n@pioneer/rules/rule-elements/testing; sdk re-exports nothing from them.\nsdk exposes the internals the moved files need through its index and\ntesting index.\n\nAffected projects for a change that touches only rule elements, from\nnx graph: 32 before, 29 after (53 projects). No cycle between rules-sdk\nand rules-rule-elements.\n\nCloses #2260\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(character): repoint collar pets spec, translate two validation keys\n\ncollar-pets.test.ts, new on main, imported ContentPackBuilder and\nfixedContent from the sdk testing entry; they live in\n@pioneer/rules/rule-elements/testing now.\n\nvalidation.unknownCompanion and validation.collarFamiliarTaken reached\nmain without de and fr text, which the shipped-locale check rejects.\n\nRefs #2260\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* style(catalog): format remaster-audit.ts\n\nbun fmt --check flags it on main, which fails the lint workspace job.\n\nRefs #2260\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-16T07:14:05+10:00",
          "tree_id": "987f157182c2f6c1a5529af253bcec089b457431",
          "url": "https://github.com/DavidDudson/pioneer/commit/175ac4916a5bb243e5ab1e9f24db05b57936d587"
        },
        "date": 1797369549962,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 503,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4930,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 223,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1377,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7306,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9e87b9646391d1d12d4e5702014b670ab20dde2a",
          "message": "feat(lint): fail classes Tailwind generates no CSS for (#3007)\n\n* feat(lint): fail classes Tailwind generates no CSS for\n\nAdd pioneer/known-classes: it builds Tailwind's design system from\nfrontier.css and reports a class in a cva(), cx(), host.class or\nsatisfies map that generates nothing. It found fr-screen-flash's\n`border-lg`, which has never existed, so its frame never rendered;\nthe dead border classes and the \"frame\" wording are removed.\n\nVariant selectors (compoundVariants conditions, defaultVariants,\nunion types, other calls) are not class names and are skipped.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(lint): check decorator host classes, key lint cache on css\n\nknown-classes skipped `host.class` inside @Component(...) because the\nwalk stopped at the first call; it now treats host.class as a class slot\nthere. Quoted selector keys are recognised, and the lint cache inputs\ninclude the stylesheets the rule reads.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n* fix(lint): skip fragments and conditions in known-classes\n\nStrings in a ${…} of a template, comparison operands and conditional\ntests are not class names; a satisfies map inside a callback is now\nchecked, and a quoted `class` key counts as one. `as const satisfies`\nmaps stay unchecked: message-key and description maps use the same form.\n\nCo-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-21T07:53:58+10:00",
          "tree_id": "19ef2418619c1989cbf97ae6c4e5d280f91e241e",
          "url": "https://github.com/DavidDudson/pioneer/commit/9e87b9646391d1d12d4e5702014b670ab20dde2a"
        },
        "date": 1797804348404,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 503,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 4930,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1378,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 7306,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 211,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "88b202a4014948755195ce1d3ce616ef91160d2c",
          "message": "perf(web): load sheet and list content only when it is needed (#3008)\n\nPage budgets has been red on main since 2026-12-15. The list pulled 1.2 MB of\nfeats through the loader's idle prefetch, and the sheet loaded ritual, spell,\nitem and archetype bundles that a fresh character never reads.\n\n- rules-data-access: registry() takes a prefetch flag; the character list's\n  filter options turn it off.\n- sheet: the ritual, spend log, active list, form picker and invested-item\n  registries load only once they have something to show; the rest, use-reset\n  and spell-resource panels no longer load archetypes.\n\nMeasured with perf:pages: /characters 411 requests, 3.75 MB; /characters/:id\n1,181 requests, 6.89 MB. The budgets are unchanged.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-21T09:24:17+10:00",
          "tree_id": "8b526fb770ad10a1e5ed4c2a34251615a85c23ef",
          "url": "https://github.com/DavidDudson/pioneer/commit/88b202a4014948755195ce1d3ce616ef91160d2c"
        },
        "date": 1797812802484,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 411,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 3748,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1181,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6887,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 218,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "ba1a9a7b665eb568a50c707e1162662b31f69ce0",
          "message": "docs(overbridge): run package bins by name in checks (#3009)\n\nbunx is refused by overbridge check and the guard. Use oxlint and nx by\nname, and describe the current queue and time limit.\n\nCo-authored-by: Claude Sonnet 5.5 <noreply@anthropic.com>",
          "timestamp": "2026-12-22T11:56:18+10:00",
          "tree_id": "1b8ee90d322f6c2dd192ebb5e82704b30bcd1963",
          "url": "https://github.com/DavidDudson/pioneer/commit/ba1a9a7b665eb568a50c707e1162662b31f69ce0"
        },
        "date": 1797904807799,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 411,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 3748,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1181,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6887,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 213,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "9aad0755d0b2d6099f73d38689d789c61441b489",
          "message": "ci(api): merge the server api jobs from 12 to 6 (#3011)\n\n* ci(api): merge the server api jobs from 12 to 6\n\nThe generation specs are split into more files and run with\nbun test --parallel, replacing the eight name-pattern shards. The other\napi specs run as two file shards.\n\nRefs #2246\n\nCo-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>\n\n* ci(api): share one rest test command and serialise the health test\n\nBoth rest shards now come from one command with every split spec named,\nso a new spec file cannot be skipped by both. The health test expects a\nclosed port, so it no longer runs beside the other binary tests.\n\nRefs #2246\n\nCo-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>\n\n* ci(api): keep api test caching and run binary tests serially\n\nThe explicit default command dropped the inferred cache and inputs.\nRunning the binary tests concurrently pushed them past the child timeout.\n\nRefs #2246\n\nCo-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>\n\n* ci(api): exclude the split specs only from the rest test shards\n\nThe exclusions sat on the default api test command, so an unconfigured\nrun skipped the generation and binary specs.\n\nRefs #2246\n\nCo-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>\n\n* ci(api): run the api db specs in parallel\n\nThe rest shards ran their files one at a time, leaving the second over the\njob time target. Each db spec creates its own database. The binary tests\nrun two at a time; unbounded concurrency pushed them past the child timeout.\n\nRefs #2246\n\nCo-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-27T04:42:46+10:00",
          "tree_id": "78d1764ee1fa6dfff36001892db28fd584130bcf",
          "url": "https://github.com/DavidDudson/pioneer/commit/9aad0755d0b2d6099f73d38689d789c61441b489"
        },
        "date": 1798311031179,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 411,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 3748,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1181,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6887,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b4f926d983b7a289a7d23c8eee082c8c8fc8bb04",
          "message": "perf(rules): stop re-validating content that is already checked (#3012)\n\n* perf(rules): stop re-validating content that is already checked\n\nBuild each checked pack once per process, narrow predicate statements by\nshape instead of re-running their schemas, and parse each rule index once.\n\nRefs #2778\n\nCo-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>\n\n* perf(rules): let an unused built pack be collected\n\nSeeding only reads pack contents, so hold the pack built for the source\ncheck weakly. Drop text that described the old schema guards.\n\nRefs #2778\n\nCo-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-27T04:43:29+10:00",
          "tree_id": "db09139b4df3a1a472befa8f3d40263e94094a6c",
          "url": "https://github.com/DavidDudson/pioneer/commit/b4f926d983b7a289a7d23c8eee082c8c8fc8bb04"
        },
        "date": 1798311257539,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 411,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 3748,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 212,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1181,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6887,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 217,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "88b2b59a4f3d5ef6a934fbb6682b0357a40344ff",
          "message": "fix(ci): repair the red checks on main (#3013)\n\n* fix(ci): repair the red checks on main\n\nLint: drop two exports nothing imports.\n\nDeity test: expect the empty anathema list the translator now writes.\n\nAPI specs: since the rest shards run in parallel, database hooks outrun\nBun's 5s default and the workers can pass Postgres' 100 connections.\nGive the shards 30s, the bug report seed 90s like the other seeding\nspecs, and CI's Postgres 300 connections.\n\nCo-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>\n\n* fix(ci): give the compiled api binary runs more time\n\nThe seeding runs take 50-60s on a CI runner when two run at once, so the\n60s child timeout killed some of them with SIGTERM.\n\nCo-Authored-By: Claude Sonnet 5.6 <noreply@anthropic.com>\n\n---------\n\nCo-authored-by: Claude Sonnet 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-30T11:12:57+10:00",
          "tree_id": "06f7dba9c99ec801fab188c676c1a7ee84e67d1f",
          "url": "https://github.com/DavidDudson/pioneer/commit/88b2b59a4f3d5ef6a934fbb6682b0357a40344ff"
        },
        "date": 1798593436952,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 411,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 3748,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 222,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1181,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6887,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 216,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "DavidDudson@users.noreply.github.com",
            "name": "David Dudson",
            "username": "DavidDudson"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "cd0d486efdf8e292868215dcd56981625d9a92fc",
          "message": "ci(api): run the server api rest shards on two workers (#3014)\n\nEach shard ran one Bun worker per core, so several specs seeded every\nofficial pack into one Postgres at once. A seed then outran its 60s or\n90s hang guard and the shard failed.\n\nCo-authored-by: Claude Sonnet 5.6 <noreply@anthropic.com>",
          "timestamp": "2026-12-30T12:49:04+10:00",
          "tree_id": "4ea574cac99738e368d538a396d4b661c8e750b2",
          "url": "https://github.com/DavidDudson/pioneer/commit/cd0d486efdf8e292868215dcd56981625d9a92fc"
        },
        "date": 1798599219286,
        "tool": "customSmallerIsBetter",
        "benches": [
          {
            "name": "page /characters: requests",
            "value": 411,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters: transfer",
            "value": 3747,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters: LCP",
            "value": 208,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          },
          {
            "name": "page /characters/:id: requests",
            "value": 1182,
            "unit": "requests",
            "extra": "all resources, desktop preset"
          },
          {
            "name": "page /characters/:id: transfer",
            "value": 6887,
            "unit": "KB",
            "extra": "transfer size of all resources"
          },
          {
            "name": "page /characters/:id: LCP",
            "value": 214,
            "unit": "ms",
            "extra": "median of the Lighthouse runs, simulated"
          }
        ]
      }
    ]
  }
}