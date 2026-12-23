import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { captureSchema, conferenceSchema, editionSchema, itemSchema, personSchema, tasteLogSchema, topicSchema } from "./lib/schema";

const from = (dir: string) => glob({ base: `./content/${dir}`, pattern: "*.md" });

export const collections = {
  captures: defineCollection({ loader: from("captures"), schema: captureSchema }),
  editions: defineCollection({ loader: from("editions"), schema: editionSchema }),
  items: defineCollection({ loader: from("items"), schema: itemSchema }),
  people: defineCollection({ loader: from("people"), schema: personSchema }),
  topics: defineCollection({ loader: from("topics"), schema: topicSchema }),
  tasteLog: defineCollection({ loader: from("taste-log"), schema: tasteLogSchema }),
  conferences: defineCollection({ loader: from("conferences"), schema: conferenceSchema }),
};
