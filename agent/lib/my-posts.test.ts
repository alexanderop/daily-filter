import { expect, it } from "vitest";
import { parseMyPosts } from "./my-posts";

it("reads blog posts from llms.txt and ignores other sections", () => {
  const text = `# alexop.dev

## Full Documentation

- [Full Blog Content](https://alexop.dev/llms-full.txt): Everything.

## Blog

- [Formal Verification for Vue Developers: No Math Required](https://alexop.dev/posts/formal-verification-for-web-developers): A model checker tries every order of events.
- [No description](https://alexop.dev/posts/no-description)

## Notes

- [A note](https://alexop.dev/notes/a-note): Not a post.
`;
  expect(parseMyPosts(text)).toEqual([
    {
      title: "Formal Verification for Vue Developers: No Math Required",
      url: "https://alexop.dev/posts/formal-verification-for-web-developers",
      description: "A model checker tries every order of events.",
    },
    { title: "No description", url: "https://alexop.dev/posts/no-description", description: "" },
  ]);
});
