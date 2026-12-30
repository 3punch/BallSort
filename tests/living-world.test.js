import test from "node:test";
import assert from "node:assert/strict";
import {
  restoredElements,
  earnedDewdrops,
  cleanIsland,
  islandWallet,
  buyDecoration,
} from "../src/livingWorld.js";
const record = (stars) => ({ moves: 20, seconds: 80, stars });

test("restoration is derived from complete breed families, not turns or duplicates", () => {
  const board = [[0, 0, 0, 0], [3, 3, 3, 3], [2, 2, 2], [], [1, 1, 2, 1]];
  assert.deepEqual(restoredElements(board), [0, 3]);
  assert.deepEqual(restoredElements([...board, [0, 0, 0, 0]]), [0, 3]);
  assert.deepEqual(restoredElements([[0, 0, 0], [0], ...board.slice(1)]), [3]);
});
test("island rewards deduplicate campaign levels across modes, but allow distinct daily dates", () => {
  const records = {
    "classic:1": record(1),
    "buddy:1": record(3),
    "classic:2": record(2),
    "daily:2026-12-09": record(3),
    "daily:2026-12-10": record(1),
  };
  assert.equal(earnedDewdrops(records), 21);
  assert.equal(earnedDewdrops({ ...records, "classic:1": record(3) }), 21);
  assert.equal(
    earnedDewdrops({
      ...records,
      "classic:1001": record(3),
      "classic:0": record(3),
    }),
    21,
  );
  assert.equal(earnedDewdrops({ "classic:1": { stars: 3 } }), 0);
  assert.equal(
    earnedDewdrops({
      "daily:2026-99-99": record(3),
      "daily:2026-02-31": record(3),
    }),
    0,
  );
});
test("purchases are bounded, idempotent and reconcile stored balances against real records", () => {
  const records = { "classic:1": record(3), "classic:2": record(3) };
  let island = buyDecoration(null, "fern", records);
  assert.equal(islandWallet(island, records).balance, 8);
  island = buyDecoration(island, "fern", records);
  assert.equal(islandWallet(island, records).balance, 8);
  island = buyDecoration(island, "pond", records);
  assert.equal(islandWallet(island, records).balance, 0);
  assert.deepEqual(buyDecoration(island, "cottage", records).owned, [
    "fern",
    "pond",
  ]);
  assert.deepEqual(buyDecoration(island, "unknown", records).owned, [
    "fern",
    "pond",
  ]);
  assert.deepEqual(islandWallet(island, {}).owned, []);
  assert.equal(
    islandWallet({ owned: ["fern", "fern", "unknown"], balance: 999 }, records)
      .balance,
    8,
  );
  assert.deepEqual(
    cleanIsland({
      night: false,
      owned: ["cottage", "cottage", "unknown", null],
    }),
    { night: false, owned: ["cottage"] },
  );
  assert.deepEqual(cleanIsland(null), { night: true, owned: [] });
});
test("a better record only awards the incremental star difference", () => {
  const old = { "classic:1": record(1) };
  const island = buyDecoration(null, "fern", old);
  assert.equal(islandWallet(island, old).balance, 0);
  assert.equal(islandWallet(island, { "classic:1": record(3) }).balance, 2);
});
