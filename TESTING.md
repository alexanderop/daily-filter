# Testing daily.filter

Same strategy as alexop.dev: keep a test when it catches a plausible
regression that types, schemas and lint would miss, and when that regression
would cost the reader or the owner something real.

## Layers

| Layer | Where | Covers |
| --- | --- | --- |
| Node (Vitest) | `src/lib/*.test.ts`, `agent/**/*.test.ts` | Edition rules (ten items, no repeats), feedback parsing and averages, feed parsers, `pnpm rate` answers |
| Journeys (Playwright BDD) | `tests/e2e/*.feature` | The built site: finite edition, read progress, navigation, phone layout, Markdown for agents |
| Scripts (`node --test`) | `scripts/*.test.mjs` | Import-boundary checker |

## What must stay covered

- **Edition rules.** An eleventh item, a repeated link or a broken reference
  fails the build and `pnpm agent:validate`.
- **Scores.** A score of 0 counts; malformed lines in feedback.jsonl fail the
  build instead of being dropped silently.

## Rules

- Await an observable result. No sleeps, no retries, no per-test timeouts,
  no focused or skipped tests (enforced by `scripts/test-discipline.mjs`).
- Prefer roles and accessible names.
- Run builds and Vitest one after the other.
