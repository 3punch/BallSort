import test from "node:test";
import assert from "node:assert/strict";
import { hasLost, modeRecordKey } from "../src/modes.js";
import { validSession, cleanRecords } from "../src/progress.js";
import { createPuzzle } from "../src/puzzle.js";

test("mode limits end exactly at the deadline but a completed board wins", () => {
  assert.equal(hasLost("rush", 299, 20, false), false);
  assert.equal(hasLost("rush", 300, 20, false), true);
  assert.equal(hasLost("rush", 300, 20, true), false);
  assert.equal(hasLost("precision", 0, 89, false), false);
  assert.equal(hasLost("precision", 0, 90, false), true);
  assert.equal(hasLost("precision", 0, 90, true), false);
  for (const mode of ["mystery", "classic", "daily"])
    assert.equal(hasLost(mode, 1000, 150, false), false);
});
test("new modes restore their own session and preserve separate records", () => {
  const board = createPuzzle(1).board;
  for (const mode of ["rush", "precision", "mystery"]) {
    assert.ok(
      validSession({
        board,
        mode,
        level: 1,
        seconds: 100,
        spent: 20,
        history: [],
      }),
    );
    const key = modeRecordKey(mode, 1, "2026-12-09");
    assert.notEqual(key, "classic:1");
    assert.ok(
      cleanRecords({ [key]: { moves: 60, seconds: 100, stars: 3 } })[key],
    );
  }
  assert.equal(
    validSession({
      board,
      mode: "precision",
      level: 1,
      seconds: 0,
      spent: -1,
      history: [],
    }),
    false,
  );
  assert.equal(
    validSession({ board, mode: "unknown", level: 1, seconds: 0, history: [] }),
    false,
  );
});
