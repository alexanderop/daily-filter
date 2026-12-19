# daily.filter

A personal, Hacker-News-style daily edition. A scheduled agent picks at most ten
links a day, reports what followed people and topics did, and learns the
reader's taste from 0–10 scores. Readers should finish an edition in one
sitting on a phone. The owner scores items in admin mode; scores are commits.

## Before editing

- Check `git status --short`. The daily agent commits to `content/` every morning.
- Node 22 (see `.nvmrc`), pnpm from `package.json`, `pnpm install --frozen-lockfile`.
- The daily run is described in [agent/PROMPT.md](agent/PROMPT.md). Code changes and
  content runs never share a commit.

## Where changes belong

- `content/` is data, written by the agent and validated by the schemas in
  [src/lib/schema.ts](src/lib/schema.ts). The site build and `pnpm agent:validate`
  use the same schemas and rules ([src/lib/rules.ts](src/lib/rules.ts)).
- `src/features/<feature>/` owns behavior: `edition` (reading, scoring, saving),
  `follows` (people and topics), `admin` (the token sign-in page).
- Hosting is GitHub Pages under `/daily-filter/`: no server. Link with
  `withBase()` from `src/lib/paths.ts`. Scores are committed from the browser
  through `src/lib/github.ts` with the owner's fine-grained token.
  Features never import each other; pages compose them.
- `src/lib`, `src/components`, `src/utils` are shared and never import features.
  `agent/` imports only `src/lib` and `src/utils`. [scripts/check-architecture.mjs](scripts/check-architecture.mjs) enforces this.
- Hydrate only interactive parts (rating, read progress, admin panel). Pages
  stay readable without JavaScript.
- Styles: tokens in [src/styles/tokens.css](src/styles/tokens.css), copied from alexop.dev.
- Every page agents care about has a Markdown twin; keep `/llms.txt` current.

## Verification

Read [TESTING.md](TESTING.md). In short:

| Change | Run |
| --- | --- |
| Rules, schemas, parsers, GitHub writes | `pnpm test:unit` |
| Rating islands, storage, focus | `pnpm test:browser` |
| Pages, navigation, Markdown routes | `pnpm check:production` |
| Anything | `pnpm check` before handoff |

Use the fake GitHub in `tests/support/` for repository writes. Never call the
real GitHub, Reddit or a paid API from a test.
