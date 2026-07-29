import { test } from "node:test";
import assert from "node:assert/strict";
import { chunkSow, normalizePdfText } from "./chunk.ts";

test("keeps small paragraphs together and drops blank ones", () => {
  const out = chunkSow("Clause one.\n\n\n  \n\nClause two.", 100);
  assert.deepEqual(out, ["Clause one.\n\nClause two."]);
});

test("starts a new chunk rather than exceeding maxChars", () => {
  const out = chunkSow(`${"a".repeat(60)}\n\n${"b".repeat(60)}`, 100);
  assert.equal(out.length, 2);
  assert.ok(out.every((c) => c.length <= 100));
});

test("hard-splits a single oversized paragraph", () => {
  const out = chunkSow("x".repeat(250), 100);
  assert.deepEqual(
    out.map((c) => c.length),
    [100, 100, 50],
  );
});

test("never emits empty or whitespace-only chunks", () => {
  for (const input of ["", "   ", "\n\n\n", "one\n\n\n\ntwo"]) {
    assert.ok(chunkSow(input).every((c) => c.trim().length > 0));
  }
});

test("loses no characters other than the separators it normalises", () => {
  const sow = Array.from(
    { length: 40 },
    (_, i) => `Clause ${i}: ${"z".repeat(80)}`,
  ).join("\n\n");
  const out = chunkSow(sow, 300);
  assert.equal(out.join("").replace(/\s/g, ""), sow.replace(/\s/g, ""));
});

test("rejoins hard-wrapped PDF lines into whole sentences", () => {
  const raw =
    "The Consultant shall deliver three\ndesign concepts for review by the\nClient.";
  assert.equal(
    normalizePdfText(raw),
    "The Consultant shall deliver three design concepts for review by the Client.",
  );
});

test("starts a new paragraph at each numbered clause", () => {
  const raw =
    "1. Scope of work\n2.1 Deliverables include a website\n3) Payment terms";
  assert.equal(normalizePdfText(raw).split("\n\n").length, 3);
});

test("normalised PDF text splits on real boundaries, not mid-sentence", () => {
  const raw = Array.from(
    { length: 30 },
    (_, i) =>
      `Clause ${i} states that the party shall\nperform the agreed work.`,
  ).join("\n");
  for (const chunk of chunkSow(normalizePdfText(raw), 300)) {
    assert.ok(
      chunk.trim().endsWith("."),
      `chunk cut mid-sentence: ${chunk.slice(-40)}`,
    );
  }
});

test("collapses blank-line runs without producing empty paragraphs", () => {
  assert.equal(normalizePdfText("One.\n\n\n\nTwo."), "One.\n\nTwo.");
  assert.equal(normalizePdfText("   \n \n"), "");
});
