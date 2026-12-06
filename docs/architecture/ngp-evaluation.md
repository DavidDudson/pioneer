# Angular compile and typecheck on TypeScript 7 (ngp spike)

Findings for [#2825 spike(web): evaluate the Angular Preprocessor (ngp) beta against ngc](https://github.com/DavidDudson/pioneer/issues/2825).
Measured 2026-12-06. The goal was narrowed during the spike: Angular compiles and typechecks under TypeScript 7 or 7.1,
by any tool. Nothing here changes the build.

## Verdict

**Not adoptable yet; usable as an experiment.** `apps/web` builds and typechecks under TypeScript 7 today, through a
community Vite plugin, not through Angular, the CLI or Nx.

| Piece                                                                                | State                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ngp in Angular                                                                       | Merged ([angular/angular#71259](https://github.com/angular/angular/pull/71259)). Only private API in `@angular/compiler-cli` 22.4.0-next.0 (`NgtscIsolatedPreprocessor`, `private/hybrid_*`). No bin, no public entry point. |
| `@angular/compiler-cli` and TypeScript                                               | Peer range is still `typescript >=6.0 <6.1` on 22.3.2 and 22.4.0-next.0. TS 7.0.2 is `latest`, 7.1.0-beta and 7.1.1-rc exist. Angular itself cannot run on TS 7.                                                             |
| `@angular/build` (22.3.0, 22.3.0-rc.0 on `next`)                                     | No ngp or TS 7 option.                                                                                                                                                                                                       |
| Nx                                                                                   | `@nx/angular` 24.0.2 cannot drive Angular 22.3 (`Package subpath './node/index' is not defined by "exports"` in `@angular-devkit/architect`). 24.1.1 can. No ngp hook.                                                       |
| [`@push-based/vite-plugin-ngp`](https://github.com/push-based/vite-plugin-ngp) 0.4.x | Works. Carries its own ngp build from Angular 22.3.2 source, uses private APIs, runs Angular 22.3 only. Typechecks with TS 7.0.2 (`tsgo`) or `tsrs`. Declares Node >=26; it ran on Node 24.21 here.                          |
| Analog                                                                               | `@analogjs/vite-plugin-angular` has NGP checker backends in progress (analogjs/analog#2895, #2914). Not tried.                                                                                                               |

Blockers to adopting: Angular publishing a public ngp entry point and lifting the TS peer range to 7.x, `@angular/build`
and Nx wiring, and the plugin leaving private APIs. Re-check when Angular ships ngp in a minor, or the CLI gets a
TS 7 option.

## What ran

`apps/web` on Angular 22.3.2, Nx 24.1.1, `@push-based/vite-plugin-ngp` 0.4.4 (0.4.5 and 0.4.6 were inside the 24 h
minimum release age), Vite 8.3.5. The same sources, the same `tsconfig.base.json` paths and `strictTemplates`.

| Run (cold, one run each, load average about 7)                    |                Wall | Peak RSS of the largest process |
| ----------------------------------------------------------------- | ------------------: | ------------------------------: |
| ngc: `nx run web:typecheck` (TypeScript 6.0.3)                    |              12.6 s |                     not sampled |
| ngc: `nx run web:build:production` (`@angular/build:application`) |              17.8 s |                         3.59 GB |
| ngp + `tsgo` (TS 7.0.2): `vite build`                             | 20.6 s, check 4.3 s |                         3.89 GB |
| ngp + `tsrs` (7.1.0-beta): `vite build`                           | 13.5 s, check 0.9 s |                         4.02 GB |

- The check alone is 3x to 14x faster under TS 7 (4.3 s and 0.9 s against 12.6 s). A whole production build is not faster
  and uses no less memory: the bundling dominates, as the issue predicted.
- The check catches errors: a `{{ definitelyMissing }}` in a template failed with
  `TS2339: Property 'definitelyMissing' does not exist on type 'SectionsMenu'`, at the template line and column.
- Peak RSS is GNU `time -v`'s largest single process, not a sum, and not PSS. Timings are single runs on a loaded
  machine: compare them as orders of magnitude.
- Not verified: the ngp output at runtime, i18n, budgets, the other Angular libraries not imported by `web`, tests
  (`play-feature:test`), `--parallel` runs. The criterion A table is therefore partial.

## Problems met

1. Vite needs its own `index.html` with a module script. It also trips the template lint, so the spike files were not
   committed.
2. Check blocks are relocated under `node_modules/.vite`, so a transitive package fails to resolve under bun's
   isolated `node_modules`: `TS2307: Cannot find module '@tanstack/table-core'` (same class as
   [analogjs/analog#2940](https://github.com/analogjs/analog/issues/2940)). Fixed with a `paths` entry.
3. The pack JSON imports (`@pioneer/content/packs/*`) needed an explicit `resolve.alias`.
4. The TS 7 option `baseUrl` is removed, so the paths in the check config are relative to the config.

## Reproduce

Bump `@angular/*` to 22.3.2 (`@angular/build` 22.3.0), `nx` and `@nx/*` to 24.1.1, add
`@push-based/vite-plugin-ngp@0.4.4` as a dev dependency. Then:

- Copy `apps/web/src/index.html` to `apps/web/index.html`. Add `<script type="module" src="/src/main.ts"></script>`
  before `</body>` and `<link rel="stylesheet" href="/src/styles.css" />` before `</head>`.
- `apps/web/tsconfig.ngp.json`:

```json
{
  "extends": "./tsconfig.app.json",
  "compilerOptions": {
    "paths": {
      "...every path of tsconfig.base.json, rewritten as ../../<path>...": [],
      "@tanstack/table-core": ["../../node_modules/.bun/@tanstack+table-core@9.3.1/node_modules/@tanstack/table-core"]
    }
  }
}
```

- `apps/web/vite.config.ngp.mts`:

```ts
// SPIKE (#2825): compiles apps/web with ngp and typechecks with TypeScript 7. Never merged.
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ngp } from '@push-based/vite-plugin-ngp';
import { defineConfig } from 'vite';

const app = import.meta.dirname;
const workspace = path.resolve(app, '../..');

export default defineConfig({
  root: app,
  cacheDir: path.join(workspace, 'node_modules/.vite/web-ngp'),
  build: { outDir: path.join(workspace, 'dist/apps/web-ngp'), emptyOutDir: true },
  resolve: {
    tsconfigPaths: true,
    alias: { '@pioneer/content/packs': path.join(workspace, 'content/packs') },
  },
  css: { postcss: workspace },
  oxc: { decorator: { legacy: true, emitDecoratorMetadata: false } },
  plugins: [
    ngp({
      tsconfig: 'tsconfig.ngp.json',
      entries: ['src/main.ts'],
      typeChecker: process.env.NGP_CHECKER === 'tsrs' ? 'tsrs' : 'tsgo',
    }),
  ],
});
```

- Run `overbridge check pioneer -- vite build --config apps/web/vite.config.ngp.mts`
  (`NGP_CHECKER=tsrs` for the TS 7.1 beta).
