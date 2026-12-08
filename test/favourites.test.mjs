import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

process.env.GIFTGUIDE_LOCAL_STORE = mkdtempSync(path.join(tmpdir(), "favs-"));
const { recordClick, topClicked } = await import("../netlify/lib/clicks.mjs");

test("favourites: most clicks first, at most two per section, unclicked left out", async () => {
  const items = [
    { id: "s1", section: "stocking" }, { id: "s2", section: "stocking" }, { id: "s3", section: "stocking" },
    { id: "p1", section: "prints" }, { id: "b1", section: "books" }, { id: "o1", section: "official" },
  ];
  const clicks = { s1: 9, s2: 8, s3: 7, p1: 3, b1: 5 };
  for (const [id, n] of Object.entries(clicks)) for (let i = 0; i < n; i++) await recordClick(id);
  assert.deepEqual(await topClicked(items, 8, 2), ["s1", "s2", "b1", "p1"]);
  assert.deepEqual(await topClicked(items, 3, 2), ["s1", "s2", "b1"]);
});
