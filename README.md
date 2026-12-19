# daily.filter

My own Hacker News: at most ten links a day, picked by an agent that learns my
taste, plus what the people and topics I follow did since yesterday.

**Live:** https://alexanderop.github.io/daily-filter/

- **Read:** today's edition, then Archive, People, Topics, Taste.
- **Score:** locally, `pnpm rate` (or `pnpm rate 2026-12-19`) walks through an
  edition and appends 0–10 scores to `content/feedback.jsonl`. Commit and push;
  the next run learns from them.
- **Agents:** `/llms.txt`, `/editions/<date>.md`, `/taste.md`, `/rss.xml`.

## How it runs

1. Each morning an agent follows [agent/PROMPT.md](agent/PROMPT.md): it collects
   candidates, reads alexop.dev for context, learns from scores, writes the
   edition and pushes to `main`.
2. [.github/workflows/pages.yml](.github/workflows/pages.yml) checks, builds and
   deploys to GitHub Pages.

## Daily schedule

Run a cloud agent at 05:00 Europe/Berlin with push access to this repository
and the prompt "Follow agent/PROMPT.md." Optional: `REDDIT_CLIENT_ID` and
`REDDIT_CLIENT_SECRET` for a Reddit script app; without them Reddit is skipped.

## Add a person or topic

Create `content/people/<id>.md` or `content/topics/<id>.md`, then run
`pnpm people:avatars` to save their avatar into `public/avatars/`:

```md
---
name: Evan You
bio: "Creator of Vue.js and Vite. Founder of VoidZero."
links:
  website: "https://evanyou.me"
  github: "yyx990803"
  bluesky: "evanyou.me"
  x: "youyuxi"
feeds:
  - { kind: bluesky, handle: evanyou.me }
  - { kind: rss, url: "https://github.com/vuejs/core/releases.atom" }
  - { kind: hn-search, query: Evan You }
---
```

Topics also take `kind: topic | source`, `always: true` (every new post shows
up) and `keywords`.
