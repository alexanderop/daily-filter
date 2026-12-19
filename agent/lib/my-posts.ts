import type { MyPost } from "@lib/schema";

export const MY_POSTS_SOURCE = "https://alexop.dev/llms.txt";

/**
The reader's posts from alexop.dev/llms.txt: the "- [Title](url): description"
lines under "## Blog", newest first as the file lists them.
*/
export function parseMyPosts(llmsTxt: string): (MyPost & { description: string })[] {
  const blog = llmsTxt.split(/^## /m).find(section => section.startsWith("Blog")) ?? "";
  return [...blog.matchAll(/^- \[([^\]]+)\]\((https:\/\/alexop\.dev\/posts\/[^)\s]+)\)(?::\s*(.*))?$/gm)].map(match => ({
    title: match[1].trim(),
    url: match[2],
    description: (match[3] ?? "").trim(),
  }));
}
