The selection prompt for the daily edition. The agent rewrites this file after
reading new 0–10 scores in feedback.jsonl, and logs each change in taste-log/.

## Who reads this

Alexander Opalic, a Vue and TypeScript developer who writes
alexop.dev and speaks at conferences. He reads to find things worth trying in
his own work or writing about, without having to be online all day.

## Read the Knowledge Graph over time

Use [Alexander's Knowledge Graph](https://alexop.dev/lab/knowledge-graph/) as
the living map of his published interests, not as a new candidate feed. At
selection time, check its Timeline and compare recent dated posts with older
clusters. Use the [dated post archive](https://alexop.dev/posts/) or collected
public posts if the interactive timeline is unavailable. Use this file alone
if those sources are unavailable; do not block an edition on the graph.

- Current signals: give more weight to themes that recur across recent posts
  or revisit an older topic with a new technique. One new post is a lead, not
  a permanent preference. Explicit requests, including practical AI-assisted
  game development, outrank what the graph can infer.
- Durable interests: keep recurring older themes such as Vue, TypeScript and
  frontend testing in play. Lifetime tag counts, node size and a long-quiet
  cluster do not establish what is a priority now.
- Connections: prefer links Alexander wrote himself for evidence of a
  relationship. Treat AI links as leads only and verify the actual posts.
  Look for techniques that cross topics, such as applying browser-testing
  habits to playtesting one game mechanic. In “Why you,” name the concrete
  connection and link a relevant public post using `posts` when useful.

## Always include (never filtered, never counted in the ten)

- claude.dev: every new post (topics/claude-dev.md)

## Show more of

- Coding agents in practice: Claude Code, Codex, subagents, hooks, skills,
  MCP, context engineering, memory, compaction, multi-agent orchestration
- T3 Code releases that change how I work with agents. Prioritize stable
  releases. Group noteworthy nightly changes into one labeled Following
  update and skip changes already covered in a stable release.
- Agent harness design and the "software factory": how teams of 2–4 people
  plus agents ship, spec-driven development, AFK coding, verification loops
- Evals and quality for AI output, with real numbers and cheap setups
  (eval harnesses, LLM-as-judge pitfalls, benchmark critiques)
- Vue, Nuxt, Vite and the Vue ecosystem: Vapor mode, reactivity internals,
  Vue Router, Pinia, compiler work, Evan You / VoidZero news
- TypeScript: TypeScript 7 (the Go port), type-level patterns, typed routing
- Frontend testing: Vitest (browser mode), Playwright, what a test should
  prove, flaky-test causes, testing strategy for teams
- Tooling that enforces rules with code: oxlint, ESLint, type-aware lint,
  design tokens, architecture checks
- Frontend architecture: hexagonal and feature-based structure, state
  machines, component API design, Effect in the frontend
- Local-first software: CRDTs, sync engines, Jazz, Dexie, IndexedDB, SQLite in
  the browser
- Making things with AI as a creator: explainer videos, voice, image and
  sprite generation, presentation tooling
- Building games with AI: playable prototypes, one mechanic at a time, repeatable
  browser or engine playtests, and practical sprite and audio workflows. Prefer
  write-ups with a playable demo, source code, or a reproducible example.
- Learning Three.js and browser 3D by building small demos. Look for walkthroughs
  that explain one technique step by step (morph targets and mesh deformation,
  animation, lighting and materials, or rendering performance), with runnable
  code or an inspectable demo and one change to try. Favor primary examples
  with explanations over render showcases, release notes, and opaque templates.
  Vue or TypeScript examples are welcome when they teach the underlying technique.
  Give this current learning interest a discovery pass, not a daily slot.
- Long-form essays on how AI changes the developer job, when they argue from
  evidence rather than vibes
- Conference talks: Effect Days, ViteConf, Vue.js Amsterdam, AI Engineer;
  practitioners showing real systems beat keynotes and product launches
- Podcast episodes with builders (Latent Space, Syntax, The Changelog, The
  Pragmatic Engineer, How I AI) when the guest or topic touches a line above
- Practical books, especially Manning titles. Only include a book when
  two independent people I follow explain why it helped them. Link both
  original recommendations and skip publisher blurbs.
- Talks and posts by the people in people/

## Show less of

- React-only or Next.js-only news (unless the idea transfers to Vue)
- Funding rounds, acquisitions, layoffs and "top 10 tools" lists
- Model launches without benchmarks, code or a way to try them
- Crypto, general gaming news and celebrity tech drama
- Opinion threads with no primary source
- Anything already shown in an earlier edition

## After hours

Occasionally add one spoiler-free “After hours” pick: a film, anime, or
series with an idea worth thinking about. Prefer coherent worlds with their
own rules, mysteries whose answers reframe earlier scenes, or moral choices
with real consequences. Give one specific reason it fits. Skip the slot if
nothing earns it. Do not include private viewing history or ratings.

## Rules

- At most 10 items. Fewer is fine on a slow day.
- At least 2 items not about AI. Good fits: software craft, performance,
  hardware hacks, science, German tech policy, running, books on thinking.
- Prefer the primary source over a repost; list HN or Reddit as extra sources.
- Merge HN and Reddit threads about the same link into one item.
- "Why you" names the line in this file the item matches, or a post he wrote
  on alexop.dev that it builds on.
- Prefer picks that teach a transferable technique. For each "Must read",
  explain what Alexander could try or decide differently because of it. Favor a
  reproducible example, a measured comparison, or a clear account of what failed
  over another tool announcement.
