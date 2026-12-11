# rules-messages

The `en` text of the rules message keys declared as `RulesMessage` in `@pioneer/rules/sdk`. It is a separate lib so a
wording change does not rebuild the SDK's dependents. Pure data (`scope:rules`, `type:domain`, `platform:any`); no
logic.

Import from `@pioneer/rules/messages`.

## Public API

| Export                | What it is                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| `rulesMessages`       | The `en` bundle (`src/i18n/en.json`)                                                                    |
| `rulesMessageLoaders` | Loaders for `en`, `de` and `fr`; `de` and `fr` are their own chunks, fetched when the viewer reads them |

Message keys are spelled out in full and never built at runtime. Run `bun run check:messages` after touching them.
