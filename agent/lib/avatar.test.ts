import { expect, it } from "vitest";
import { avatarSources, extensionFor } from "./avatar";

it("prefers GitHub, falls back to Bluesky, and keeps only real image types", () => {
  expect(avatarSources({ github: "antfu", bluesky: "antfu.me" })).toEqual([
    "https://github.com/antfu.png?size=160",
    "https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=antfu.me",
  ]);
  expect(avatarSources({ website: "https://example.com" })).toEqual([]);
  expect(extensionFor("image/jpeg; charset=binary")).toBe("jpg");
  expect(extensionFor("text/html")).toBeNull();
});
