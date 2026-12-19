import { z } from "zod";

/**
Shapes of everything under `content/`. The site build (content.config.ts) and
the daily agent (agent/validate.ts) both parse with these, so a file the agent
writes either builds or fails validation before it is committed.
*/

export const MAX_ITEMS = 10;

export const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lowercase-kebab-case id");

/**
YAML turns an unquoted 2026-12-19 into a Date; keep dates as plain day strings.
*/
export const isoDate = z.preprocess(
  value => (value instanceof Date ? value.toISOString().slice(0, 10) : value),
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD")
);

export const feedSchema = z.discriminatedUnion("kind", [
  /** RSS or Atom: blogs, GitHub releases (…/releases.atom), YouTube channels. */
  z.object({ kind: z.literal("rss"), url: z.url() }),
  z.object({ kind: z.literal("bluesky"), handle: z.string().min(1) }),
  z.object({ kind: z.literal("reddit"), subreddit: z.string().regex(/^\w+$/) }),
  /** Hacker News stories matching a phrase, e.g. a person's name. */
  z.object({ kind: z.literal("hn-search"), query: z.string().min(1) }),
]);
export type Feed = z.infer<typeof feedSchema>;

export const activitySchema = z.object({
  date: isoDate,
  text: z.string().min(1),
  kind: z.string().min(1),
  url: z.url().optional(),
});
export type Activity = z.infer<typeof activitySchema>;

const handle = z.string().regex(/^[\w.-]+$/, "a handle, not a URL");

export const profileLinks = z.object({
  website: z.url().optional(),
  github: handle.optional(),
  bluesky: handle.optional(),
  x: handle.optional(),
  /** YouTube channel handle (without @) or channel id. */
  youtube: handle.optional(),
});
export type ProfileLinks = z.infer<typeof profileLinks>;

export const personSchema = z.object({
  name: z.string().min(1),
  /** One or two sentences on who they are and why they are worth following. */
  bio: z.string().default(""),
  links: profileLinks.default({}),
  feeds: z.array(feedSchema).default([]),
  /** One sentence the agent rewrites each run: what they are doing lately. */
  now: z.string().default(""),
  updated: isoDate.optional(),
  activity: z.array(activitySchema).default([]),
});
export type Person = z.infer<typeof personSchema>;

export const topicSchema = personSchema.extend({
  /**
  `topic`: a subject followed across sources. `source`: one publication or
  newsletter. `channel`: a YouTube channel, e.g. a conference's. `podcast`: a show.
  */
  kind: z.enum(["topic", "source", "channel", "podcast"]),
  /** Every new post goes into Following, unfiltered. */
  always: z.boolean().default(false),
  keywords: z.array(z.string()).default([]),
});
export type Topic = z.infer<typeof topicSchema>;

export const itemFormat = z.enum(["article", "talk", "video", "podcast"]);
export type ItemFormat = z.infer<typeof itemFormat>;
/** Talks, videos and podcasts per edition, so long items don't crowd out reading. */
export const MAX_WATCH_ITEMS = 3;

export const MY_POSTS_PREFIX = "https://alexop.dev/posts/";

export const myPost = z.object({
  title: z.string().min(1),
  url: z.url().refine(url => url.startsWith(MY_POSTS_PREFIX), `must be a post under ${MY_POSTS_PREFIX}`),
});
export type MyPost = z.infer<typeof myPost>;

export const itemSchema = z.object({
  title: z.string().min(1),
  url: z.url(),
  /** The edition this item first appeared in. */
  date: isoDate,
  sources: z
    .array(z.object({ name: z.string().min(1), detail: z.string().optional(), url: z.url().optional() }))
    .min(1),
  person: slug.optional(),
  topics: z.array(slug).default([]),
  tags: z.array(z.string()).default([]),
  /** Reading time, or the running time of a talk, video or episode. */
  minutes: z.number().int().positive(),
  format: itemFormat.default("article"),
  /** Who speaks in a talk, video or episode. */
  speaker: z.string().optional(),
  /** The conference, show or channel it comes from, e.g. "Effect Days 2026". */
  show: z.string().optional(),
  /** Thumbnail to download into public/thumbs/<id>.jpg (talks and videos). */
  thumbnail: z.url().optional(),
  /** Why the agent thinks this matters to the reader, in one sentence. */
  why: z.string().min(1),
  /** The reader's own alexop.dev posts this item builds on, linked under "Why you". */
  myPosts: z.array(myPost).max(2).default([]),
});
export type Item = z.infer<typeof itemSchema>;

export const followingSchema = z.object({
  ref: slug,
  kind: z.enum(["person", "topic", "source"]),
  text: z.string().min(1),
  label: z.string().min(1),
  url: z.url().optional(),
});
export type Following = z.infer<typeof followingSchema>;

export const editionSchema = z.object({
  date: isoDate,
  scanned: z.number().int().nonnegative(),
  sourceCount: z.number().int().nonnegative(),
  sections: z.array(z.object({ title: z.string().min(1), items: z.array(slug).min(1) })).min(1),
  following: z.array(followingSchema).default([]),
});
export type Edition = z.infer<typeof editionSchema>;

export const tasteLogSchema = z.object({
  date: isoDate,
  summary: z.string().min(1),
});

/** IMDb-style score: 0 = should not have been picked, 10 = exactly what I want. */
export const MAX_SCORE = 10;
export const rating = z.number().int().min(0).max(MAX_SCORE);
export type Rating = z.infer<typeof rating>;

export const feedbackLine = z.object({
  date: isoDate,
  item: slug,
  rating,
  at: z.string(),
});
export type FeedbackLine = z.infer<typeof feedbackLine>;

export const conferenceSchema = z.object({
  name: z.string().min(1),
  /** Missing until the organizer announces dates. */
  start: isoDate.optional(),
  end: isoDate.optional(),
  place: z.string().min(1),
  online: z.boolean().default(false),
  url: z.url().optional(),
  /** Last day to submit a talk, when known. */
  cfp: isoDate.optional(),
  /** What makes it interesting, e.g. "Vue & testing". */
  focus: z.array(z.string()).default([]),
  /** A channel topic with the conference's recorded talks. */
  channel: slug.optional(),
  /** Dates checked on the organizer's own page. */
  verified: z.boolean().default(false),
});
export type Conference = z.infer<typeof conferenceSchema>;
