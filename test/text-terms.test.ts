import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import termsData from "../src/app/data/terms.json" with { type: "json" };
import { findTerms } from "../src/lib/text-terms.ts";

test("each region term is replaced somewhere in the content", () => {
  const directory = path.join(process.cwd(), "content");
  const terms = termsData.map((mapping) => ({ term: mapping.US, value: mapping.US }));
  const replaced = new Set<string>();
  for (const file of fs.readdirSync(directory).filter((name) => name.endsWith(".md"))) {
    for (const match of findTerms(fs.readFileSync(path.join(directory, file), "utf8"), terms)) {
      replaced.add(match.value);
    }
  }
  assert.deepEqual(
    terms.map(({ term }) => term).filter((term) => !replaced.has(term)),
    [],
  );
});
