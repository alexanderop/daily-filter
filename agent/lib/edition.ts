import { z } from "zod";
import { berlinNow } from "@lib/conferences";
import { normalizeUrl } from "@lib/links";
import { bookProblems, allEditionProblems } from "@lib/rules";
import {
  bookSchema, editionSchema, followingSchema, isMedia, itemFormat, itemSchema, MAX_ITEMS, myPost, slug,
  type Edition, type Following, type Item, type MyPost, type Topic,
} from "@lib/schema";
import { youtubeId } from "@lib/videos";
import { slugify } from "./discover";
import { candidateSchema, missingSources, type Candidate } from "./parse";

const text = z.string().trim().min(1);
const url = z.url().refine(value => /^https?:\/\//.test(value), "Use an HTTP(S) link");
const metadata = {
  url, speaker: text.optional(), minutes: z.number().int().positive().optional(),
  brief: followingSchema.shape.brief,
};
const pick = z.strictObject({
  ...metadata,
  brief: metadata.brief.unwrap(), why: text, summary: text,
  id: slug.optional(), title: text.optional(), format: itemFormat.optional(), show: text.optional(),
  person: slug.nullable().optional(), topics: z.array(slug).optional(), tags: z.array(text).default([]),
  posts: z.array(text).max(2).default([]), book: bookSchema.optional(),
  section: z.enum(["Must read", "Worth a skim", "Not about AI"]).optional(),
});
const mention = z.strictObject({
  ...metadata, ref: slug.optional(), text: text.optional(), label: text.optional(),
  actionDate: followingSchema.shape.actionDate,
});
export const selectionSchema = z.strictObject({
  picks: z.array(pick).min(1).max(MAX_ITEMS),
  following: z.array(mention).default([]), note: z.string().default(""),
});
export type Selection = z.infer<typeof selectionSchema>;

export const collectionSchema = z.object({
  generatedAt: z.iso.datetime(), scanned: z.number().int().nonnegative(), sourceCount: z.number().int().nonnegative(),
  errors: z.array(z.object({ source: text })).default([]),
  candidates: z.array(candidateSchema),
});
export type Collection = z.infer<typeof collectionSchema>;

export interface Catalog {
  items: Map<string, Item>;
  editions: Edition[];
  people: Set<string>;
  topics: Map<string, Topic>;
  posts: MyPost[];
}

type Context = Catalog & { date: string; candidates: Map<string, Candidate> };
type PickInput = z.infer<typeof pick>;
type Mention = z.infer<typeof mention>;

function relatedPosts(refs: string[], posts: MyPost[]) {
  return refs.map(ref => {
    const post = posts.find(entry => entry.url === ref || entry.url.split("/").at(-1) === ref);
    if (!post) throw new Error(`Unknown alexop.dev post: ${ref}`);
    return myPost.parse(post);
  });
}

function sourceFor(link: string, candidate?: Candidate) {
  if (!candidate) return { name: new URL(link).hostname };
  return { name: candidate.source, detail: candidate.detail, url: candidate.discussionUrl };
}

function defaults(candidate: Candidate | undefined, ctx: Context) {
  if (!candidate?.follow) return { topics: [] };
  const { follow } = candidate;
  const topic = ctx.topics.get(follow.ref);
  const person = follow.kind === "person" && candidate.source.includes("(RSS)") ? follow.ref : undefined;
  if (!topic) return { person, topics: [] };
  const format = topic.kind === "podcast" ? "podcast" : undefined;
  const show = ["channel", "podcast"].includes(topic.kind) ? topic.name : undefined;
  return { topics: [follow.ref], format, show };
}

function validateReferences(ctx: Context, topics: string[], person?: string | null) {
  if (person && !ctx.people.has(person)) throw new Error(`Unknown person: ${person}`);
  for (const id of topics) if (!ctx.topics.has(id)) throw new Error(`Unknown topic: ${id}`);
}

function attribution(input: PickInput, ctx: Context, candidate?: Candidate) {
  const inferred = defaults(candidate, ctx);
  const person = input.person === undefined ? inferred.person : input.person;
  const topics = input.topics ?? inferred.topics;
  validateReferences(ctx, topics, person);
  const format = input.book ? "book" : input.format ?? inferred.format;
  return { person: person ?? undefined, topics, format, show: input.show ?? inferred.show };
}

function itemId(input: PickInput, title: string, ctx: Context) {
  const id = input.id ?? slugify(title).slice(0, 72).replace(/-$/, "");
  if (!slug.safeParse(id).success || ctx.items.has(id)) throw new Error(`Choose a unique id for ${title}`);
  return id;
}

function pickMetadata(input: PickInput, ctx: Context) {
  const candidate = ctx.candidates.get(normalizeUrl(input.url));
  if (candidate?.follow?.always) throw new Error(`Already included in Following. Remove from picks: ${input.url}`);
  const title = input.title ?? candidate?.title;
  if (!title) throw new Error(`Supply a title for a link outside the collection: ${input.url}`);
  const id = itemId(input, title, ctx);
  const minutes = input.minutes ?? candidate?.minutes;
  if (!minutes) throw new Error(`Supply verified minutes for ${input.url}`);
  return { candidate, title, id, minutes };
}

function makePick(input: PickInput, ctx: Context) {
  const { candidate, title, id, minutes } = pickMetadata(input, ctx);
  const data = itemSchema.parse({
    title, url: input.url, date: ctx.date, minutes, sources: [sourceFor(input.url, candidate)],
    ...attribution(input, ctx, candidate), speaker: input.speaker, tags: input.tags, book: input.book,
    brief: input.brief, why: input.why, myPosts: relatedPosts(input.posts, ctx.posts),
  });
  const errors = bookProblems(data, ctx.people);
  if (errors.length) throw new Error(errors.join("\n"));
  const section = isMedia(data.format) ? "Watch & listen" : input.section ?? "Worth a skim";
  ctx.items.set(id, data);
  return { id, data, section, body: input.summary };
}

function labelFor(link: string, topic?: Topic) {
  if (topic?.kind === "podcast") return "podcast";
  if (youtubeId(link)) return "video";
  return /^https:\/\/github\.com\/.+\/releases\//.test(link) ? "release" : "post";
}

function mentionRef(input: Mention, candidate?: Candidate) {
  const ref = input.ref ?? candidate?.follow?.ref;
  if (!ref) throw new Error(`Supply a followed ref for ${input.url}`);
  return ref;
}

function makeMention(input: Mention, ctx: Context): Following {
  const candidate = ctx.candidates.get(normalizeUrl(input.url));
  const ref = mentionRef(input, candidate);
  const topic = ctx.topics.get(ref);
  const kind = ctx.people.has(ref) ? "person" : "topic";
  return followingSchema.parse({
    ...input, ref, kind: topic?.kind === "source" ? "source" : kind,
    label: input.label ?? labelFor(input.url, topic),
    text: input.text ?? candidate?.title, minutes: input.minutes ?? candidate?.minutes,
  });
}

function followingFor(selection: Selection, ctx: Context) {
  const seen = new Set(ctx.editions.flatMap(edition =>
    edition.following.flatMap(entry => entry.url ? [normalizeUrl(entry.url)] : [])
  ));
  const picked = new Set([...ctx.items.values()].filter(item => item.date === ctx.date).map(item => normalizeUrl(item.url)));
  const mentions = new Map<string, Following>();
  for (const input of selection.following) {
    const key = normalizeUrl(input.url);
    if (picked.has(key)) throw new Error(`Already selected as a pick. Remove from Following: ${input.url}`);
    if (mentions.has(key)) throw new Error(`Repeated Following link: ${input.url}`);
    mentions.set(key, makeMention(input, ctx));
  }
  for (const [key, candidate] of ctx.candidates) {
    if (!candidate.follow?.always || seen.has(key) || mentions.has(key)) continue;
    mentions.set(key, makeMention({ url: candidate.url }, ctx));
  }
  return [...mentions.values()];
}

const order = ["Must read", "Worth a skim", "Watch & listen", "Not about AI"];

export function assembleEdition(selection: Selection, scan: Collection, catalog: Catalog, now: Date) {
  const date = berlinNow(now).day;
  if (date !== berlinNow(new Date(scan.generatedAt)).day) throw new Error("Stale collection. Run agent:collect for today.");
  if (catalog.editions.some(edition => edition.date === date)) throw new Error(`Edition ${date} already exists`);
  const ctx = {
    ...catalog, date, items: new Map(catalog.items),
    candidates: new Map(scan.candidates.map(candidate => [normalizeUrl(candidate.url), candidate])),
  };
  const items = selection.picks.map(input => makePick(input, ctx));
  if (items.filter(item => item.section === "Must read").length > 3) throw new Error("Choose at most three Must read picks");
  const sections = order.map(title => ({
    title, items: items.filter(item => item.section === title).map(item => item.id),
  })).filter(section => section.items.length);
  const edition = editionSchema.parse({
    date, completedAt: now.toISOString(), scanned: scan.scanned, sourceCount: scan.sourceCount,
    missingSources: missingSources(scan.errors.map(entry => entry.source)), sections, following: followingFor(selection, ctx),
  });
  const follows = new Set([...ctx.people, ...ctx.topics.keys()]);
  const errors = allEditionProblems([...ctx.editions, edition], ctx.items, follows);
  if (errors.length) throw new Error(errors.join("\n"));
  return { edition, items, note: selection.note };
}
