import assert from "node:assert/strict";
import { test } from "node:test";
import { forbiddenImports } from "./check-architecture.mjs";

test("features stay apart and shared code stays independent", () => {
  assert.deepEqual(forbiddenImports("src/features/edition/a.ts", 'import x from "@features/admin/server/http";'), [
    'src/features/edition/a.ts imports @features/admin/server/http',
  ]);
  assert.deepEqual(forbiddenImports("src/lib/site.ts", 'import x from "../features/edition/x";'), [
    "src/lib/site.ts imports ../features/edition/x",
  ]);
  assert.deepEqual(forbiddenImports("agent/collect.ts", 'import x from "../src/features/edition/x";'), [
    "agent/collect.ts imports ../src/features/edition/x",
  ]);
  assert.deepEqual(forbiddenImports("src/features/edition/a.ts", 'import x from "@lib/site";\nimport y from "./b";'), []);
});
