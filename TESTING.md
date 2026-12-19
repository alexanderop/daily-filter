# Testing daily.filter

Same strategy as alexop.dev: keep a test when it catches a plausible
regression that types, schemas and lint would miss, and when that regression
would cost the reader or the owner something real.

## Layers

| Layer | Where | Covers |
| --- | --- | --- |
| Node (Vitest) | `src/lib/*.test.ts`, `agent/**/*.test.ts` | Edition rules (ten items, no repeats), feedback parsing, feed parsers, commits to the fake GitHub |
| Browser (Vitest + Chromium) | `src/features/edition/**/*.test.ts` | Score islands against a fake api.github.com: a failed save keeps the scores, reload restores them, other accounts see nothing |
| Journeys (Playwright BDD) | `tests/e2e/*.feature` | The built site: finite edition, navigation, phone layout, Markdown for agents |
| Scripts (`node --test`) | `scripts/*.test.mjs` | Import-boundary checker |

## What must stay covered

- **GitHub writes.** A commit that races another commit keeps both sets of
  lines; a refused write commits nothing.
- **Unsaved ratings.** They survive a failed save and a reload.
- **Edition rules.** An eleventh item, a repeated link or a broken reference
  fails the build and `pnpm agent:validate`.

## Rules

- Await an observable result. No sleeps, no retries, no per-test timeouts,
  no focused or skipped tests (enforced by `scripts/test-discipline.mjs`).
- Prefer roles and accessible names.
- Run builds and Vitest one after the other.

## Trying the admin flow by hand

The admin commits from the browser with a fine-grained token, so a local run
writes to the real repository. Use a scratch repository: change `GITHUB.repo`
in `src/lib/config.ts` locally, run `pnpm dev`, open
`http://localhost:4321/daily-filter/admin/` and paste a token for that repo.
