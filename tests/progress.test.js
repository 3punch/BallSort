import test from "node:test";
import assert from "node:assert/strict";
import {
  validBoard,
  validSession,
  dailySeed,
  today,
  recordWin,
  starsFor,
  readSaved,
  writeSaved,
} from "../src/progress.js";
import { createPuzzle } from "../src/puzzle.js";

test("saved sessions validate board counts and metadata before restoring", () => {
  const board = createPuzzle(1).board;
  const session = {
    board,
    level: 1,
    mode: "classic",
    seconds: 3,
    history: [board],
  };
  assert.ok(validSession(session));
  assert.equal(validSession({ ...session, seconds: -1 }), false);
  assert.equal(validSession({ ...session, level: NaN }), false);
  assert.equal(
    validSession({ ...session, mode: "daily", date: "2001-01-01" }),
    false,
  );
  assert.ok(validSession({ ...session, mode: "daily", date: today() }));
  assert.equal(validBoard([[1]]), false);
  const broken = board.map((t) => [...t]);
  broken[0][0] = 99;
  assert.equal(validBoard(broken), false);
});
test("daily puzzle seed is stable for a date and produces a valid puzzle", () => {
  assert.equal(dailySeed("2026-12-09"), dailySeed("2026-12-09"));
  assert.notEqual(dailySeed("2026-12-09"), dailySeed("2026-12-10"));
  assert.ok(validBoard(createPuzzle(dailySeed()).board));
  assert.match(today(), /^\d{4}-\d{2}-\d{2}$/);
});
test("records preserve best results and never double count replayed levels", () => {
  let r = recordWin({}, "classic:1", 64, 100);
  r = recordWin(r, "classic:1", 100, 150);
  assert.equal(Object.keys(r).length, 1);
  assert.deepEqual(r["classic:1"], { moves: 64, seconds: 100, stars: 3 });
  assert.equal(starsFor(65), 3);
  assert.equal(starsFor(66), 2);
  assert.equal(starsFor(91), 1);
});
test("storage errors and malformed JSON do not crash the game", () => {
  const old = globalThis.localStorage;
  try {
    globalThis.localStorage = {
      getItem() {
        return "{bad";
      },
      setItem() {
        throw Error("quota");
      },
    };
    assert.equal(readSaved("key", null), null);
    assert.doesNotThrow(() => writeSaved("key", {}));
  } finally {
    globalThis.localStorage = old;
  }
});

test("corrupt records are discarded without losing valid wins", async () => {
  const { cleanRecords } = await import("../src/progress.js");
  assert.deepEqual(
    cleanRecords({
      "classic:1": { moves: 60, seconds: 90, stars: 3 },
      "daily:2026-12-09": null,
      "classic:2": { moves: -1, seconds: 3, stars: 8 },
    }),
    { "classic:1": { moves: 60, seconds: 90, stars: 3 } },
  );
});
