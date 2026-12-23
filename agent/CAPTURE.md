# Save a link to the knowledge library

Do this only on an explicit reader request to collect or save a public link
(or an otherwise clear capture request). Do not modify the daily edition, taste,
ratings, or schedule. Captures are public on GitHub Pages; never publish private,
unlisted or token-bearing URLs, personal notes, account information or chat
content. Confirm any unclear audience before saving. Read the primary source;
don't claim to have watched a video when only its description was available.
Use a concise original summary with a concrete idea, verified source/title,
tags and, when supported, author and runtime. Use person/topic ids only for
existing records. Do not copy articles or transcripts.

Create a local JSON object (see schema below) and run:

```sh
pnpm capture /tmp/capture.json
pnpm agent:validate
pnpm check
pnpm build
```

```json
{
  "title": "Verified source title",
  "url": "https://example.org/article",
  "date": "2026-12-23",
  "format": "article",
  "source": "Publication or channel",
  "brief": "One concrete takeaway.",
  "summary": "A concise, source-grounded description in original words.",
  "tags": ["topic"]
}
```

Use the date of capture in Europe/Berlin; formats are article, video, talk,
podcast and book. Optional fields: author, minutes (only verified or a stated
reading-time estimate), person, topics. Canonical duplicates are rejected
within captures, and a matching daily pick is merged in Library without
modifying its edition. Never invent metadata. Commit only the new capture,
not code or unrelated files. Review and publish through the authorized
GitHub workflow, check the deployed Library anchor, and report the link.
