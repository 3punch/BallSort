import test from "node:test";
import assert from "node:assert/strict";
import {
  isSolved,
  legalMoves,
  moveCats,
  topRun,
  PRECISION_BUDGET,
  LIFE_SECONDS,
} from "../src/game/rules.js";
import { canonicalKey, nextHint, solve } from "../src/game/solver.js";
import {
  HISTORY_LIMIT,
  createSession,
  recoveryDepth,
  restoreSession,
  sessionReducer,
  status,
  toSaved,
} from "../src/game/session.js";
import { createPuzzle } from "../src/puzzle.js";
import { validBoard, validSession, today } from "../src/progress.js";

/** Replay run-form solver moves with real game rules (buddy lift = run moves). */
function replay(board, moves, mode = "buddy") {
  for (const [from, to] of moves) {
    const r = moveCats(board, from, to, { mode, buddyAll: true });
    assert.ok(r, `illegal solver move ${from}->${to}`);
    board = r.board;
  }
  return board;
}

/** Deterministic random legal play. */
function scramble(board, steps, seed) {
  for (let k = 0; k < steps; k++) {
    const moves = legalMoves(board);
    if (!moves.length) break;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const [i, j] = moves[seed % moves.length];
    board = moveCats(board, i, j).board;
  }
  return board;
}

test("topRun and isSolved describe stacks precisely", () => {
  assert.equal(topRun([]), 0);
  assert.equal(topRun([1, 0, 0]), 2);
  assert.equal(topRun([2, 2, 2, 2]), 4);
  assert.ok(isSolved([[0, 0, 0, 0], [], [1, 1, 1, 1]]));
  assert.ok(!isSolved([[0, 0, 0], [0]]));
});

test("legalMoves matches moveCats exactly", () => {
  const board = createPuzzle(42).board;
  const listed = new Set(legalMoves(board).map(String));
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 9; j++)
      assert.equal(!!moveCats(board, i, j), listed.has(`${i},${j}`));
});

test("canonical key ignores tube order", () => {
  assert.equal(
    canonicalKey([[0, 1], [], [2]]),
    canonicalKey([[2], [0, 1], []]),
  );
  assert.notEqual(canonicalKey([[0, 1]]), canonicalKey([[1, 0]]));
});

test("solver finds a legal, replayable path for every campaign level", () => {
  for (let level = 1; level <= 1000; level++) {
    const { board } = createPuzzle(level);
    const result = solve(board);
    assert.equal(result.status, "solvable", `level ${level}`);
    assert.ok(isSolved(replay(board, result.moves)), `level ${level} replay`);
  }
});

test("solver proves dead ends and never mislabels solvable boards", () => {
  // No legal move at all: full tubes, no space anywhere.
  const jammed = [
    [0, 1, 0, 1],
    [1, 0, 1, 0],
    [2, 3, 2, 3],
    [3, 2, 3, 2],
  ];
  assert.equal(legalMoves(jammed).length, 0);
  assert.equal(solve(jammed).status, "stuck");
  assert.deepEqual(nextHint(jammed), { kind: "stuck" });
  // Every solver "stuck" verdict on scrambled positions must have no
  // single-cat move that leads to a solvable position (spot-check soundness).
  let stuck = 0;
  for (let level = 1; level <= 60; level++) {
    const board = scramble(createPuzzle(level).board, 40, level);
    const r = solve(board);
    if (r.status === "solvable") {
      assert.ok(isSolved(replay(board, r.moves)));
    } else if (r.status === "stuck") {
      stuck++;
      for (const [i, j] of legalMoves(board))
        assert.notEqual(solve(moveCats(board, i, j).board).status, "solvable");
    }
  }
  assert.ok(stuck > 0, "scrambles should include proven dead ends");
});

test("solver stays within an interactive time budget", () => {
  let worst = 0;
  for (let level = 1; level <= 200; level++) {
    const board = scramble(createPuzzle(level).board, 25, level * 7);
    const t = performance.now();
    solve(board);
    worst = Math.max(worst, performance.now() - t);
  }
  assert.ok(worst < 250, `worst solve ${worst.toFixed(1)}ms`);
});

test("session reducer: select, move, reject, undo", () => {
  let s = createSession({ level: 3, mode: "classic", date: today() });
  const [from, to] = legalMoves(s.board)[0];
  s = sessionReducer(s, { type: "tap", tube: from });
  assert.equal(s.selected, from);
  const before = s.board;
  s = sessionReducer(s, { type: "tap", tube: to });
  assert.equal(s.event.type, "moved");
  assert.equal(s.spent, 1);
  assert.equal(s.history.length, 1);
  assert.equal(
    s.history[0],
    before,
    "history keeps the immutable previous board",
  );
  assert.ok(validBoard(s.board));
  s = sessionReducer(s, { type: "undo" });
  assert.deepEqual(s.board, before);
  assert.equal(s.spent, 1, "undo never refunds spent moves");
  // An illegal target is rejected and re-selects a non-empty tube.
  const board = [[0], [1], [], [0, 0, 0], [1, 1, 1]];
  let r = {
    ...createSession({ level: 1, mode: "classic", date: today(), board }),
  };
  r = sessionReducer(r, { type: "tap", tube: 0 });
  r = sessionReducer(r, { type: "tap", tube: 1 });
  assert.equal(r.event.type, "rejected");
  assert.equal(r.selected, 1);
});

test("session reducer: hints point along a winning path and finish the level", () => {
  let s = createSession({ level: 77, mode: "classic", date: today() });
  for (let guard = 0; guard < 200 && !status(s).won; guard++) {
    s = sessionReducer(s, { type: "hint" });
    assert.equal(s.event.tone, "move");
    s = sessionReducer(s, { type: "tap", tube: s.hint[1] });
    assert.equal(s.event.type, "moved");
  }
  assert.ok(status(s).won, "following hints alone solves the puzzle");
  assert.equal(sessionReducer(s, { type: "hint" }), s, "no hints after a win");
  assert.equal(sessionReducer(s, { type: "undo" }), s, "no undo after a win");
});

test("dead-end hint tells the player how far to undo", () => {
  let s;
  for (let seed = 1; seed < 50; seed++) {
    s = createSession({ level: 5, mode: "classic", date: today() });
    let r = seed;
    for (let k = 0; k < 80 && solve(s.board).status === "solvable"; k++) {
      const moves = legalMoves(s.board);
      r = (Math.imul(r, 1664525) + 1013904223) >>> 0;
      const [i, j] = moves[r % moves.length];
      s = sessionReducer(sessionReducer(s, { type: "tap", tube: i }), {
        type: "tap",
        tube: j,
      });
    }
    if (solve(s.board).status === "stuck") break;
  }
  assert.equal(
    solve(s.board).status,
    "stuck",
    "random play reached a dead end",
  );
  const hinted = sessionReducer(s, { type: "hint" });
  assert.equal(hinted.event.tone, "stuck");
  const depth = recoveryDepth(s.history);
  assert.equal(hinted.event.undo, depth);
  let back = s;
  for (let k = 0; k < depth; k++) back = sessionReducer(back, { type: "undo" });
  assert.equal(solve(back.board).status, "solvable");
});

test("clock: ticks freeze on pause and finished games; lives commit on timeout", () => {
  let s = createSession({ level: 1, mode: "lives", date: today() });
  s = sessionReducer(s, { type: "pause", paused: true });
  assert.equal(sessionReducer(s, { type: "tick" }).seconds, 0);
  s = sessionReducer(s, { type: "pause", paused: false });
  for (let t = 0; t < LIFE_SECONDS; t++)
    s = sessionReducer(s, { type: "tick" });
  assert.equal(s.lifeLost, 1);
  assert.equal(s.event.type, "life-lost");
  assert.equal(s.event.remaining, 8);
  let p = createSession({ level: 1, mode: "precision", date: today() });
  p = { ...p, spent: PRECISION_BUDGET };
  assert.ok(status(p).lost);
  assert.equal(sessionReducer(p, { type: "tap", tube: 0 }), p);
});

test("history is capped and saved sessions round-trip through validation", () => {
  let s = createSession({ level: 9, mode: "portal", date: today() });
  let seed = 3;
  for (let k = 0; k < HISTORY_LIMIT + 40; k++) {
    let moves = legalMoves(s.board);
    if (!moves.length) {
      s = sessionReducer(s, { type: "undo" });
      moves = legalMoves(s.board);
    }
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const [i, j] = moves[seed % moves.length];
    s = sessionReducer(sessionReducer(s, { type: "tap", tube: i }), {
      type: "tap",
      tube: j,
    });
    if (status(s).won) break;
  }
  assert.ok(s.history.length <= HISTORY_LIMIT);
  const saved = JSON.parse(JSON.stringify(toSaved(s)));
  assert.ok(validSession(saved));
  const restored = restoreSession(saved);
  assert.deepEqual(toSaved(restored), saved);
});
