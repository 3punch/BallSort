import test from "node:test";
import assert from "node:assert/strict";
import { moveCats, lifeClock, hasLost, MODES } from "../src/modes.js";
import { createPuzzle } from "../src/puzzle.js";
import { validSession, cleanRecords } from "../src/progress.js";
import { trackFor } from "../src/soundtracks.js";
const done = (board) =>
  board.every(
    (t) => !t.length || (t.length === 4 && t.every((c) => c === t[0])),
  );

test("portal rotations preserve solutions with remapped tube positions", () => {
  for (const level of [1, 17, 50, 500, 1000]) {
    let { board, solution } = createPuzzle(level),
      offset = 0,
      spent = 0;
    for (const [from, to] of solution) {
      const r = moveCats(board, (from + offset) % 9, (to + offset) % 9, {
        mode: "portal",
        spent,
      });
      assert.ok(r);
      board = r.board;
      if (r.shuffled) offset = (offset + 6) % 9;
      spent++;
    }
    assert.ok(done(board), `portal solution at ${level}`);
  }
});
test("buddy lift handles whole runs, capacity limits and single-cat precision", () => {
  const board = [[0, 0, 0], [1, 2, 0], []];
  const group = moveCats(board, 0, 2, { mode: "buddy" });
  assert.equal(group.count, 3);
  assert.deepEqual(group.board[2], [0, 0, 0]);
  assert.deepEqual(board, [[0, 0, 0], [1, 2, 0], []]);
  const partial = moveCats(board, 0, 1, { mode: "buddy" });
  assert.equal(partial.count, 1);
  assert.equal(partial.board[1].length, 4);
  assert.equal(
    moveCats(board, 0, 2, { mode: "buddy", buddyAll: false }).count,
    1,
  );
  assert.equal(moveCats(board, 0, 0, { mode: "buddy" }), null);
  assert.equal(moveCats([[0], [1]], 0, 1, { mode: "buddy" }), null);
});
test("nine lives expires at exact deadlines and never refunds elapsed lives", () => {
  assert.deepEqual(lifeClock(19, 0, 0), {
    used: 0,
    checkpoint: 0,
    remaining: 1,
  });
  assert.deepEqual(lifeClock(20, 0, 0), {
    used: 1,
    checkpoint: 20,
    remaining: 20,
  });
  assert.deepEqual(lifeClock(45, 0, 2), {
    used: 4,
    checkpoint: 40,
    remaining: 15,
  });
  assert.deepEqual(lifeClock(45, 40, 4), {
    used: 4,
    checkpoint: 40,
    remaining: 15,
  });
  assert.equal(lifeClock(180, 0, 0).used, 9);
  assert.equal(hasLost("lives", 180, 0, false, 9), true);
  assert.equal(hasLost("lives", 180, 0, true, 9), false);
});
test("new modes retain their state, records and dedicated music", () => {
  for (const mode of ["portal", "buddy", "lives"]) {
    assert.ok(MODES[mode]);
    assert.equal(trackFor({ mode }), mode);
    const s = {
      board: createPuzzle(1).board,
      level: 1,
      mode,
      seconds: 25,
      spent: 2,
      history: [],
      lifeLost: 1,
      lastAction: 20,
      buddyAll: false,
    };
    assert.ok(validSession(s));
    assert.ok(
      cleanRecords({ [mode + ":1"]: { moves: 60, seconds: 100, stars: 3 } })[
        mode + ":1"
      ],
    );
    assert.equal(validSession({ ...s, lifeLost: 10 }), false);
    assert.equal(validSession({ ...s, lastAction: 26 }), false);
    assert.equal(validSession({ ...s, buddyAll: "yes" }), false);
  }
});
