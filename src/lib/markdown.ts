import { domainOf, type EditionView, type ItemEntry, type Site } from "./site";

/**
Plain Markdown for agents: the same edition a reader sees, without HTML.
*/
export function editionMarkdown(edition: EditionView, site: Site, origin: string): string {
  const names = new Map([...site.people, ...site.topics].map(entry => [entry.id, entry.data.name]));
  const lines = [
    `# daily.filter — ${edition.date}`,
    "",
    `${edition.itemCount} items, about ${edition.minutes} minutes. Scanned ${edition.scanned} links from ${edition.sourceCount} sources.`,
    "",
  ];
  if (edition.following.length) {
    lines.push("## Following since yesterday", "");
    for (const entry of edition.following) {
      const text = entry.url ? `[${entry.text}](${entry.url})` : entry.text;
      lines.push(`- **${names.get(entry.ref) ?? entry.ref}** (${entry.label}): ${text}`);
    }
    lines.push("");
  }
  let number = 0;
  for (const section of edition.sections) {
    lines.push(`## ${section.title}`, "");
    for (const item of section.items) lines.push(...itemLines(item, ++number, names));
  }
  lines.push(`Web: ${origin}/editions/${edition.date}/`);
  return `${lines.join("\n")}\n`;
}

function itemLines(item: ItemEntry, number: number, names: Map<string, string>): string[] {
  const { data } = item;
  const from = data.person ? ` · from ${names.get(data.person) ?? data.person}` : "";
  const sources = data.sources.map(source => [source.name, source.detail].filter(Boolean).join(" ")).join(", ");
  const tags = data.tags.map(tag => ` #${tag}`).join("");
  return [
    `${number}. ${data.format === "article" ? "" : `[${data.format}${data.show ? `, ${data.show}` : ""}] `}[${data.title}](${data.url}) (${domainOf(data.url)})${from}`,
    `   - Sources: ${sources} · ${data.minutes} min${data.format === "article" ? " read" : ""}${tags ? ` ·${tags}` : ""}`,
    `   - Why: ${data.why}`,
    ...data.myPosts.map(post => `   - Builds on my post: [${post.title}](${post.url})`),
    `   - Summary: ${(item.body ?? "").trim().replaceAll(/\s*\n\s*/g, " ")}`,
    "",
  ];
}
