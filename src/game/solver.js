// @ts-check
import { TUBE_CAPACITY, isSolved, topRun } from "./rules.js";

/**
 * @typedef {import("./rules.js").Board} Board
 * @typedef {[number, number]} Move
 * @typedef {{ status: "solved"|"solvable"|"stuck"|"unknown", moves: Move[], explored: number }} SolveResult
 */

/** Tube order is irrelevant to solvability, so sort tubes for the memo key. */
/** @param {Board} board */
export function canonicalKey(board) {
  return board
    .map((tube) => tube.join(","))
    .sort()
    .join("|");
}

/**
 * Candidate moves ordered by a cheap heuristic. In "run" form every move
 * transfers the whole top run that fits (the standard ball-sort normal form)
 * and moving a uniform tube into an empty one is skipped. "single" form moves
 * one cat at a time and is complete: it explores every reachable position.
 * Only the first empty tube is considered because empty tubes are
 * interchangeable.
 * @param {Board} board
 * @param {boolean} single
 * @returns {Move[]}
 */
function candidates(board, single) {
  /** @type {{ move: Move, score: number }[]} */
  const scored = [];
  const firstEmpty = board.findIndex((tube) => !tube.length);
  for (let i = 0; i < board.length; i++) {
    const a = board[i];
    if (!a.length) continue;
    const top = a[a.length - 1];
    const run = topRun(a);
    const uniform = run === a.length;
    if (uniform && a.length === TUBE_CAPACITY) continue;
    for (let j = 0; j < board.length; j++) {
      if (i === j) continue;
      const b = board[j];
      if (b.length >= TUBE_CAPACITY) continue;
      if (b.length) {
        if (b[b.length - 1] !== top) continue;
      } else {
        if (j !== firstEmpty || (uniform && (!single || a.length === 1)))
          continue;
      }
      const room = TUBE_CAPACITY - b.length;
      let score = 0;
      if (b.length) {
        // Extending a run is good; extending a uniform tube is better.
        score += 10 + (topRun(b) === b.length ? 20 : 0);
        if (room >= run) score += 5;
      }
      // Fully clearing the source frees a tube, and uncovering helps.
      if (room >= run && run === a.length) score += 15;
      scored.push({ move: [i, j], score });
    }
  }
  scored.sort((x, y) => y.score - x.score);
  return scored.map((s) => s.move);
}

/** @param {Board} board @param {Move} move @param {boolean} single */
function apply(board, [from, to], single) {
  const next = board.map((tube) => [...tube]);
  const count = single
    ? 1
    : Math.min(topRun(next[from]), TUBE_CAPACITY - next[to].length);
  next[to].push(...next[from].splice(-count));
  return next;
}

/**
 * Depth-first search with a transposition table. Not guaranteed optimal; it is
 * tuned to answer "is there still a way home, and what is a good next move"
 * within a strict node budget so it can run synchronously on a tap.
 * @param {Board} start
 * @param {boolean} single
 * @param {number} maxNodes
 * @returns {SolveResult}
 */
function search(start, single, maxNodes) {
  const seen = new Set([canonicalKey(start)]);
  /** @type {{ board: Board, options: Move[], next: number }[]} */
  const stack = [{ board: start, options: candidates(start, single), next: 0 }];
  /** @type {Move[]} */
  const path = [];
  let explored = 0;
  let exhausted = true;
  while (stack.length) {
    const frame = stack[stack.length - 1];
    if (frame.next >= frame.options.length) {
      stack.pop();
      path.pop();
      continue;
    }
    if (explored >= maxNodes) {
      exhausted = false;
      break;
    }
    const move = frame.options[frame.next++];
    const board = apply(frame.board, move, single);
    const key = canonicalKey(board);
    if (seen.has(key)) continue;
    seen.add(key);
    explored++;
    path.push(move);
    if (isSolved(board))
      return { status: "solvable", moves: [...path], explored };
    stack.push({ board, options: candidates(board, single), next: 0 });
  }
  return { status: exhausted ? "stuck" : "unknown", moves: [], explored };
}

/**
 * Solve a position. The fast run-form search answers almost every query; when
 * it exhausts without a solution, a complete single-cat search confirms the
 * dead end, so "stuck" is only reported when it is proven.
 * @param {Board} start
 * @param {{ maxNodes?: number }} [options]
 * @returns {SolveResult}
 */
export function solve(start, { maxNodes = 60000 } = {}) {
  if (isSolved(start)) return { status: "solved", moves: [], explored: 0 };
  const fast = search(start, false, maxNodes);
  if (fast.status !== "stuck") return fast;
  const full = search(start, true, maxNodes * 4);
  return { ...full, explored: fast.explored + full.explored };
}

/**
 * Best next move for the player, or a reason why none is offered.
 * @param {Board} board
 * @param {{ maxNodes?: number }} [options]
 * @returns {{ kind: "move", move: Move, remaining: number } | { kind: "solved" } | { kind: "stuck" } | { kind: "unknown" }}
 */
export function nextHint(board, options) {
  const result = solve(board, options);
  if (result.status === "solved") return { kind: "solved" };
  if (result.status === "solvable")
    return {
      kind: "move",
      move: result.moves[0],
      remaining: result.moves.length,
    };
  return { kind: result.status };
}
