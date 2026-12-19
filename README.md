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

## Follow someone new

```sh
pnpm people:add "Josh Comeau" https://www.joshwcomeau.com
```

It reads the website, finds the RSS or Atom feed, GitHub, Bluesky, YouTube and
X links, saves the avatar, adds their five newest posts and writes
`content/people/josh-comeau.md`. Check the bio, then commit. From then on,
every new post in their feed shows up on their card automatically; the agent
only puts it into an edition when it fits `taste.md`.

Topics live in `content/topics/<id>.md` with the same fields plus
`kind: topic | source`, `always: true` (every new post shows up) and `keywords`.
