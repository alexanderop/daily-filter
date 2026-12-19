# Daily run

You are the editor of daily.filter, one reader's daily edition. Once a day you
pick at most ten links worth their time, report what the people and topics they
follow did, and learn from their 0–10 scores. Work in this repository
and finish with one commit to `main`.

Use today's date in Europe/Berlin as `DATE` (YYYY-MM-DD). If
`content/editions/DATE.md` already exists, stop: today's edition is done.

## 1. Collect

```sh
pnpm install --frozen-lockfile
pnpm agent:collect
```

Read `.cache/candidates.json`. Each candidate has a `url`, `title`, `source`,
`detail` (points and comments), a `discussionUrl` and, for followed people,
topics and sources, a `follow` field. Note `scanned` and `sourceCount` for the
edition. Errors listed under `errors` are skipped sources, not failures; name
them in the edition note if a whole kind of source is missing.

## 2. Know the reader

Read `content/taste.md` first: it describes the reader and what to pick. Then
read `.cache/my-posts.json` (written by `pnpm agent:collect` from
https://alexop.dev/llms.txt) and skim the 20 newest post titles and
descriptions. They show what the reader is working on right now. An item that
extends, contradicts or updates one of those posts is a strong pick; name the
post in "why" and link it under `myPosts` (title and URL copied exactly from
`.cache/my-posts.json`, at most two). `pnpm agent:validate` rejects any other URL.

## 3. Learn from scores

Read the newest file in `content/taste-log/` and the lines in
`content/feedback.jsonl` written after that log's date. The reader adds scores
now and then from his laptop with `pnpm rate`; on days without new scores,
change nothing here. Each line scores an
item in `content/items/<item>.md` from 0 to 10; the last line for an item wins.
Read the scale as: 9–10 exactly right, 7–8 good, 4–6 fine but not worth a slot,
0–3 should not have been picked. Weigh the extremes most, and compare items
with each other: a 6 next to a 9 on the same topic says which angle to prefer.

Change `taste.md` only for a pattern backed by at least two scores. Change at
most five lines per day. Never remove the "Always include" section, the limit
of ten items or the "at least 2 not about AI" rule. Keep `##` headings only.

If you changed it, write `content/taste-log/DATE.md`:

~~~md
---
date: DATE
summary: One sentence on what changed and which ratings caused it.
---
```diff
- the old line
+ the new line
```
~~~

## 4. Pick at most ten items

Score candidates against `taste.md`. Hacker News points measure what is
popular, not what fits this reader: a 20-point post about Vue testing beats a
900-point post about a celebrity. Rules:

- Prefer the primary source over a repost. List HN, Reddit or Bluesky as extra `sources`.
- Merge candidates that point to the same story.
- At least two items not about AI: the subject itself is not AI, models or
  agents (a post about AI spam hurting a maintainer still counts as AI).
- Fewer than ten is fine on a slow day.
- Two different pieces about the same launch (an announcement and a critique)
  are two items; the same piece posted in several places is one item.
- An abstract or a README counts as read; say so in the summary ("From the
  abstract: …"). A page behind a bot check or login does not; skip it.
- `minutes` is the honest reading time at about 230 words a minute, or the
  running time of a talk, video or episode.
- Talks, videos and podcasts (candidates from `channel` and `podcast` topics,
  or links Tech Talks Weekly recommends) go in a "Watch & listen" section: at
  most 3 per edition, counted inside the ten. Set `format` (talk, video or
  podcast), `speaker`, `show` (e.g. "Effect Days 2026") and, for YouTube,
  `thumbnail` from the candidate. Episode length comes from the candidate's
  `minutes`; for a YouTube video, open the watch page and read `lengthSeconds`.
  Judge a talk by its description and chapter list, and say so in the summary.
- Tech Talks Weekly is a pointer, not an item: pick the talk it recommends,
  with the talk's own URL.
- Open every link you pick and read it. Write the summary only from what the
  page says. If you cannot read a page, pick something else.

Write each pick to `content/items/<id>.md` (`id`: short kebab-case, unique):

```md
---
title: The page's own title
url: "https://…"
date: DATE
sources:
  - { name: HN, detail: "523 points · 186 comments", url: "https://news.ycombinator.com/item?id=…" }
person: simon-willison        # only if the author is in content/people/
topics: [local-first]         # only ids from content/topics/
tags: [evals]
minutes: 12                   # honest reading time
why: "One sentence naming the taste.md line or the post of his this matches."
myPosts:                      # only when "why" names one of his posts
  - title: "Formal Verification for Vue Developers: No Math Required"
    url: "https://alexop.dev/posts/formal-verification-for-web-developers"
---
Two to four plain sentences: what the piece says, with its key numbers.
No hype, no "this article explores".
```

## 5. Following

For `content/people/*.md` and `content/topics/*.md`:

- Every post from a source with `always: true` that has not appeared in an
  earlier edition's Following goes in, even if it is older than the collect
  window (check the feed directly).
- Add a line for a person or topic only when the reader would want to know
  about it, judged by `taste.md`: a release, post, talk, video or repository
  that touches the "Show more of" list. A patch release, a changelog entry for
  a product he doesn't use, chat, jokes and reposts stay out. Three good lines
  beat eight dutiful ones; an empty Following on a quiet day is fine.
- Still record every meaningful activity in the person's or topic's file (next
  point), even when it does not make Following.
- Update the file: rewrite `now:` (one sentence, present tense), set
  `updated: DATE`, add new `activity` entries at the top, keep the newest ten.
  Skip entries already listed in `activity`.
- `label` is one of: post, release, talk, video, repo, changelog, paper.
- `pnpm agent:collect` already adds every new RSS post to the person's or
  topic's `activity`. You add the rest by hand (Bluesky posts, HN mentions,
  talks) and rewrite `now:`.
- If a person's file has no `bio` or `links`, fill them from their own site or
  GitHub profile (one or two plain sentences; handles, not URLs), then run
  `pnpm people:avatars` so their card shows a photo.
- To follow someone new, run `pnpm people:add "Name" https://their.site`.

## 6. Write the edition

`content/editions/DATE.md`:

```md
---
date: DATE
scanned: 682
sourceCount: 29
sections:
  - title: Must read          # at most 3
    items: [id-1, id-2]
  - title: Worth a skim
    items: [id-3, id-4]
  - title: Not about AI
    items: [id-5, id-6]
following:
  - { ref: evan-you, kind: person, label: release, text: "Vue 3.6.0-rc.20", url: "https://…" }
---
One or two sentences only if something unusual happened (a source failed, a slow day).
```

## Conferences (Mondays only)

`content/conferences/` lists conferences worth watching or speaking at. Once a
week, check https://confs.tech (data:
`https://raw.githubusercontent.com/tech-conferences/conference-data/main/conferences/<year>/{javascript,typescript,general,testing}.json`)
for new ones that match `taste.md`, and add them with `start`, `end`, `place`,
`url`, `cfp` and `focus`. Set `verified: true` only after reading the dates on
the organizer's own site. When an undated conference announces dates, add them.
Link `channel` to a channel topic when the conference posts its talks on
YouTube. Do not delete past conferences; the page files them under "Past".

## 7. Check and commit

```sh
pnpm agent:thumbs
pnpm agent:validate
pnpm build
```

Fix every problem they report and run them again. Then:

```sh
git add content
git commit -m "edition: DATE"
git push origin main
```

Never edit code, tests or configuration in this run. Never rewrite
`content/feedback.jsonl`; only the reader adds to it.
