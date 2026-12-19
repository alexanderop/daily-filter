# Conferences

Each morning, recheck calls due in the next seven days against the correct
year's official submission page. Correct changed dates and cutoffs, update
`cfpOpenAsOf` if still accepting talks, and clear it if the call closed
early. Today highlights confirmed open calls due within three days. Keep
the broader conference discovery and maintenance below for Mondays.

`content/conferences/` lists conferences worth watching or speaking at. Once a
week, check https://confs.tech (data:
`https://raw.githubusercontent.com/tech-conferences/conference-data/main/conferences/<year>/{javascript,typescript,general,testing}.json`)
for new ones that match `taste.md`, and add them with `start`, `end`, `place`,
`url`, `cfp` and `focus`. Set `verified: true` only after reading the dates on
the organizer's own site. When an undated conference announces dates, add them.
End each venue's `place` with a comma and its country in English, such as
"Berlin, Germany" or "San Jose, CA, USA". The region filter uses this field.
Set `place: Online` for fully remote events. Keep the physical venue for
hybrid conferences and set `online: true` if streaming is available.
For split conferences and recurring meetups, write a short `schedule` and
list each actual event day in `eventDays` in chronological order. Each entry
has a `date` (YYYY-MM-DD at the venue) and optional `onlineOnly: true`.
Keep these dates aligned with any `start` and `end`. The overlap view uses
these days, so skip gaps between meetings and never use submission dates.
Check existing open and unknown calls on the organizer's site for the correct
year. Use `cfp` for the last day to submit a regular talk and `cfpOpens` for
a known opening day. Convert the submission cutoff to Europe/Berlin including
daylight saving before writing `cfp` and optional `cfpTime` ("HH:mm"). Record
midnight as "24:00" on the preceding day. Leave `cfpTime` out if the organizer
only gives a date. Put important speaker constraints in `notice`.
When submissions are open, set `cfpUrl` to the actual
submission page and `cfpOpenAsOf` to today's date. Remove `cfpOpenAsOf` if
the call closes early. Without a closing date, confirmation expires after
one week. Never infer an open call from the event date or a prior year.
For open calls, add `pitch.idea` with a concrete example for that audience
and `pitch.post` with the exact title and URL from `.cache/my-posts.json`.
Use only public material. Keep private proposals and application history out.
Match public talks at https://alexop.dev/talks/ to their event series. For talks listed as
"Online", check the recording or event link to identify the series. Keep
the series ID stable and append new past `appearances` (date, title, url).
Keep meetups under `community: true`. Update `notice` and `newsUrl` when an
organizer announces a return. Remove outdated notes once dates are known.
Link `channel` to a channel topic when the conference posts its talks on
YouTube. Do not delete past conferences; the page files them under "Past".
