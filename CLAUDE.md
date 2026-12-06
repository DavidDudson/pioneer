# Pioneer

Pathfinder 2e (remaster) character manager: Nx monorepo, Bun + Elysia + Drizzle/Postgres API, Angular web app.
Architecture, ADRs and the roadmap live in `docs/`; UI rules in `.claude/rules/frontier/` (`ui.md` and `components.md`
for templates, `build.md` and `theme.md` for frontier internals, `routes.md`, `storybook.md`; they load by path, so open
one directly when it did not); licensing in `NOTICE.md`. Read the relevant ones before changing an area.

## Workflow

Project management is GitHub only: milestones M0-M12 and i18n, epics as issues, stories as sub-issues, board
"Pioneer" (`users/DavidDudson/projects/2`), dependency order through "blocked by" links.

- Every story is one full-stack vertical slice in one PR: migration, domain/engine, contract, API, Angular
  feature, `en` message keys, tests.
- Epics are split into story sub-issues before work starts and delivered as stacked PRs with `gh stack`, one
  story per layer.
- Engine output carries message descriptors, never literal user-facing text (ADR-0009).
- Components that render rules data are presentational ones in a `ui` library, with a story each, or containers in a
  `feature` library (ADR-0028).
- PR titles are Conventional Commits too (squash merge). The user merges.

Repo skills in `.claude/skills`: `reimport` (re-run the Foundry content import), `checks` (local lint, format,
typecheck and test commands, and what CI runs), `frontier-taste` (read frontier's visual rules before UI work).
Everything else comes from
overbridge's plugins, with pioneer's rules in `.overbridge/ext/` and `.overbridge/personas/`:

| Need                                        | Skill                                   | Pioneer's part                                                    |
| ------------------------------------------- | --------------------------------------- | ----------------------------------------------------------------- |
| Board issue to PR (pick, plan, build, ship) | `loop-item`, `start-item`               | `start-item/read-item.md` (board, blocked-by, epics), `plan.md`   |
| Commit, push, open PR, screenshots, wait    | `ship-pr` (also stacks, via `gh stack`) | `ship-pr/commit.md`, `screenshots.md`, `pr-body.md`, `post-pr.md` |
| Review feedback and CI                      | `resolve-feedback`                      | `resolve-feedback/fix.md`                                         |
| Continue an open PR                         | `pickup`                                | squash merges: rebase, see `ship-pr/commit.md`                    |
| Pre-PR review                               | `mob-review` (overbridge-review plugin) | `.overbridge/personas/pioneer-*.md`                               |

Helper: `.claude/scripts/pr-screenshots.sh` (upload PR screenshots to the `pr-screenshots` branch, print Markdown links).

PRs that change UI carry before/after screenshots. Pages behind auth: sign in locally through the dev bypass,
`/api/auth/dev/<dev user id>?returnTo=<path>` (`.overbridge/ext/ship-pr/screenshots.md`).

## Code style

Lint is strict and is the source of truth. The rules that trip agents most are in `.claude/rules/code-style.md`, which
loads when you read TypeScript or templates.

## Checks

**CI runs the full checks; locally run only small, cheap ones.** Verify with oxlint and `bun fmt` on the files, the
touched project's `typecheck`, and the specs next to the change (`bunx nx run <project>:test --include="**/<name>.spec.ts"`).
Never run `bun run affected`, `nx affected`, `bun run lint:workspace` or `bun run check` locally: the affected space
is often large and they use a lot of CPU. Run every lint, typecheck or test command through
`overbridge check pioneer -- <command>`. It runs the command in the dev shell, once the machine's load is under 70% of
its cores. It also takes a turn in a queue shared by all workspaces, so only one workspace runs checks at a time and
the others wait. Check `uptime` first if you are unsure how busy the machine is. A run is killed after 3 minutes
(180 s, exit 124). If one times out, stop and ask the user whether to allow 6 minutes. Rerun with
`--timeout-seconds 360` only after they say yes. Never raise the limit on your own. Never wrap the call in a longer
timeout or run it in the background to get round it.

**Specs:** route tests send requests through `routeClient` from `@pioneer/shared/server/testing`. Other specs keep a
small stateful fake instead of `vi.fn`/`mock` spies (assert its state or the output). `bun run audit:specs` lists the
offenders.

**Never run Prettier**, with `bunx prettier` or any other way: the formatter is `bun fmt`, and one Prettier pass
rewrites unrelated files. The agent shell does not load direnv: commit and push through
`overbridge shell pioneer -- git ...`, because the commit hooks need `typos`, `prek` and the rest. The tool table, hooks
and what CI runs are in the `checks` skill.
