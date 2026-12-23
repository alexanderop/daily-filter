# daily.filter

My own Hacker News: at most ten links a day, picked by an agent that learns my
taste, plus what the people and topics I follow did since yesterday.

**Live:** https://alexanderop.github.io/daily-filter/

- **Read:** today's edition, then Archive, Videos, Podcasts, People, Topics, Taste.
- **Score:** locally, `pnpm rate` (or `pnpm rate 2026-12-19`) walks through an
  edition and appends 0–10 scores to `content/feedback.jsonl`. Commit and push;
  the next run learns from them.
- **Agents:** `/llms.txt`, `/editions/<date>.md`, `/videos.md`, `/podcasts.md`, `/taste.md`, `/rss.xml`.

## Reading in five minutes

Today shows a one-sentence takeaway per pick. Opening a summary, opening a
source or making a choice counts as reviewed. Only source clicks count as
opened. Finish an edition whenever you like. Save for later puts a pick in
Library, and choosing Already know this or Not interested replaces that
choice. Select again to undo. Browser choices never become public ratings.

Videos collects direct YouTube links from every edition, including Following.
Podcasts lists recommended episodes and lets you filter by show. Cover art
comes from the shows’ RSS feeds and lives in `public/podcast-covers/<topic-id>.jpg`.
Search by title, speaker or topic, sort by date or runtime, and save recommendations to
Library. Each date links to the original recommendation. The daily thumbnail
step caches images locally so browsing the archive makes no requests to YouTube.

After a gap between visits, While you were away ranks picks from intervening
editions by their position, newest first on ties. It skips opened or handled
items and finished editions, caps the list at ten, and stays until dismissed.
The library and catch-up load public summaries from `picks.json` as needed.
Personal state stays in local storage on this device. Clearing it resets the
library, decisions, visits and reading progress.

The home page shows linked changes due within a week and confirmed calls due
within three days, with Berlin cutoffs. Applied and Pass silence that call
and can be undone on its conference card. The date reflects the last
published edition. The page warns after 06:00 Berlin if today's edition is
missing and shows the source failures recorded by the agent. This is not a
live scheduler connection.

## Second brain / capture

The Library is also a public searchable archive: collected resources and past
Daily picks are indexed by title, source, author, tags and original summaries.
A collected link is stored in `content/captures/` independently of daily
editions. The same canonical link is shown once when it appears in both.
The original daily edition stays unchanged. Use
[the capture workflow](agent/CAPTURE.md) to add a verified public resource.
Browser-local saves remain on this device; no private notes or personal
reading history are published. Agents can read `/library.md`.

## How it runs

1. `pnpm agent:collect` collects links, merges reposts, updates feed activity
   and prepares the scores and CFPs that need attention.
2. The editor follows [the daily prompt](agent/PROMPT.md), reads the originals
   and writes one local selection in `.cache/selection-YYYY-MM-DD.json`.
3. `pnpm agent:finish` creates the edition and its items, checks content,
   caches thumbnails and builds the site. Existing editions stay intact.
   A failed thumbnail request leaves a working link and can be retried.
4. The scheduled editor reviews and commits content and images. The
   [Pages workflow](.github/workflows/pages.yml) checks and deploys main.

The committed edition and its linked items are the source for Today, Archive,
Videos, Podcasts, Library, catch-up, RSS and Markdown. There is no separate
playlist to maintain. Direct YouTube links identify videos and podcast feeds
identify episodes. A YouTube-hosted podcast can appear in both archives while
using a single daily slot. Tags describe topics. The site builds from the
committed files without the collection cache or network access.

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

## Conferences

The page groups calls by submission status using the current date in Berlin.
Use `?region=europe` or `?region=usa` to filter by venue, including the
overlap comparison and recorded talks. All regions includes events with
unknown locations. The Europe filter includes countries outside the EU.
Use `?cfp=open&returning=1` to see open calls at familiar events. Public
appearances come from [alexop.dev](https://alexop.dev/talks/). The three
entries listed as Online were matched through [Vue.js Nation](https://vuejsnation.com/2025/),
[Vue.js Talks #16](https://luma.com/bdqfzaui) and [GitHub Copilot Dev Days](https://globalai.community/e/7pn9l68e).
Where the dates differ, the list uses the event schedule, including
[Frontend Nation Forge Day](https://frontendnation.com/2025).
Use `?overlaps=1` to open the chronological comparison. It compares event
dates at each venue, including the first and last day. Split events and
meetups use only the in-person dates in `eventDays`. A filter keeps each
matching event's overlaps visible even when the other event falls outside it.

The page, including Been there, omits online-only events and meetups with
past appearances. Hybrid conferences stay on the list. Marking a meetup
as attended hides it on this device. Use Undo last mark to bring it back.
Public Markdown only knows about recorded appearances.

Manual attendance marks live in the browser only. The static HTML and
`conferences.md` contain the build date and public information only.
See [the collection instructions](agent/CONFERENCES.md) for updates.

## Conference artwork

The marks in `public/conferences/` come from alexop.dev. TACON uses the Summit Community mark. Original sources for the organizer artwork follow.

- [vue-talks.png](https://images.lumacdn.com/calendars/f3/3830815e-cbda-48cc-9dc4-0cb395408ac8.png)
- [qs-tag.svg](https://www.qs-tag.de/fileadmin/Resources/QSTag/Public/Images/svg/logo-white.svg)
- [summit-community.png](https://events.summit-community.de/app/uploads/2025/07/cropped-apple-touch-icon-192x192.png)
- [wearedevelopers.svg](https://www.wearedevelopers.com/_web/brand/wearedevelopers-logo.svg)
- [dwx.png](https://cdn.ebnermediagroup.de/developer-world_de/blt22276bff283176bd/blt466307fbffa7d9cb/68147bdf358df8916e101e1c/DWX_Logo_white_shortversion_big_40.png)
- [madvue.png](https://madvue.es/favicon.ico)
- [asqf.png](https://www.asqf.de/wp-content/uploads/2025/04/cropped-2025_Shop-Favicon-192x192.png)
- [vue-amsterdam.svg](https://assets.jsworldconference.com/logo_vuejs_amsterdam_b4b41918cb.svg)
- [frontend-queens.png](https://frontendqueens.com/_assets/images/a612d6a2a484b1852d7c16cb2e41c126.png)
- [frontend-nation.png](https://frontendnation.com/images/FN-favicon.png)
