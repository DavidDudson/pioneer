---
name: checks
description: How to run pioneer's linters, formatters, typecheck and tests locally, and what CI runs. Use before committing or running any lint, format, typecheck or test command, or when a hook or CI check fails.
---

# Checks

`just db-up` for Postgres only when a db test you run needs it. CI runs
`bun run check` split across parallel jobs (the `ci:*` scripts); a new `check` target goes in one of them too.
A `plan` job runs first (`tools/ci-plan-run.ts`): it keeps the entries of `.github/ci-jobs.json` that cover a project the
change affects, and the `ci:*` scripts run `nx affected` against its base, so a change to docs or content runs lint and
little else. A new project needs no entry; a new job group does.

Nx caches typecheck, test and lint by their inputs. The dev shell points `NX_CACHE_DIRECTORY` at
`~/.cache/nx/pioneer`, shared by every worktree, so a rerun on unchanged inputs replays instead of running. CI keeps
its own `.nx/cache`.

## Formatters and linters

Run these in the devshell. The agent shell does not load direnv, so `overbridge check pioneer -- <cmd>` enters the shell
for you once its turn comes in the queue. `overbridge shell pioneer -- <cmd>` enters it without queueing: use that for
`git commit`, whose hooks need `typos`, `prek` and the rest. Hooks (`just hooks`, `prek.toml`) run the
file-level ones on staged files, then typecheck the Nx projects that own them (and `tools/`), specs included, so a type
error fails the commit, not CI (a type error in a spec breaks the build like one in source); `bun run lint:workspace`
runs the whole-repo ones (CI).

| Tool                                                   | Owns                                                   | Check                                                                     | Fix                                    |
| ------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------- | -------------------------------------- |
| bun fmt                                                | Formatting: TS, HTML, JSON, MD, CSS                    | `bun run format:check`                                                    | `bun run format`, or `bun fmt <files>` |
| oxlint                                                 | TypeScript lint, incl. `pioneer/*` rules               | `bunx nx run <project>:lint`                                              | `bunx oxlint --fix <files>`            |
| ESLint                                                 | Angular templates (`.html`)                            | `bunx nx run <project>:lint-templates`                                    | `bunx eslint --fix <files>`            |
| Biome                                                  | CSS lint only                                          | `bunx biome lint --error-on-warnings`                                     | `bunx biome lint --write <files>`      |
| taplo                                                  | TOML format and lint                                   | `taplo check && taplo fmt --check`                                        | `taplo fmt`                            |
| rumdl                                                  | Markdown lint                                          | `rumdl check .`                                                           | `rumdl check --fix .`                  |
| typos                                                  | Spelling                                               | `typos`                                                                   | `typos -w`                             |
| knip                                                   | Unused files, exports, dependencies                    | `bunx knip`                                                               | Delete the export, or the file         |
| hadolint, `tofu fmt`                                   | `Dockerfile`, `infra/`                                 | `hadolint Dockerfile`, `tofu fmt -check -recursive infra`                 | `tofu fmt -recursive infra`            |
| `check:messages`, `check:components`, `check:contrast` | Message keys, component coverage, token contrast       | `bun run check:messages` (and the others)                                 | Fix the keys, stories or tokens        |
| committed                                              | Conventional Commit subjects, 72 characters at most    | Runs in the `commit-msg` hook                                             | Reword the commit                      |
| bun check / ngc                                        | Types, specs included                                  | `bunx nx run <project>:typecheck`; `bun run typecheck:tools` for `tools/` | Fix the code                           |
| bun test, vitest                                       | Tests: `bun test` for libs and API, vitest for Angular | `bunx nx run <project>:test`; one spec: `--include="**/<name>.spec.ts"`   | Fix the code                           |

| Scope                              | Command                                                            |
| ---------------------------------- | ------------------------------------------------------------------ |
| Your change (run locally)          | oxlint/`bun fmt` on the files, one project's `typecheck` and specs |
| Projects CI says are affected      | `bun run affected` (CI only, not locally)                          |
| Repo-wide linters and format check | `bun run lint:workspace` (CI only, not locally)                    |
| Everything CI runs                 | `bun run check` (CI only, not locally)                             |
