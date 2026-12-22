// @ts-check
import { COLOR_COUNT, TUBE_CAPACITY, isCompleteTube } from "./game/rules.js";

/**
 * @typedef {import("./game/rules.js").Board} Board
 * @typedef {{ boundaries: number, completeStacks: number, isExpert: boolean }} Quality
 * @typedef {{ board: Board, solution: [number, number][], quality: Quality }} Puzzle
 */

/** Minimum colour boundaries for an "expert" board. */
export const EXPERT_BOUNDARIES = 14;

/** @param {Board} board @returns {Quality} */
export function puzzleQuality(board) {
  const boundaries = board.reduce(
    (n, t) => n + t.slice(1).filter((c, i) => c !== t[i]).length,
    0,
  );
  const completeStacks = board.filter(isCompleteTube).length;
  return {
    boundaries,
    completeStacks,
    isExpert: boundaries >= EXPERT_BOUNDARIES && completeStacks === 0,
  };
}
/**
 * Reverse legal moves from a solved board so every generated puzzle has a
 * solution. Deterministic per level: saved games and daily seeds rely on it,
 * so the RNG and search order must never change.
 * @param {number} level
 * @returns {Puzzle}
 */
export function createPuzzle(level) {
  const count = COLOR_COUNT;
  let seed = level * 1789 + 21;
  /** @param {number} n */
  const rand = (n) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed % n;
  };
  /** @type {Puzzle | undefined} */
  let best;
  let bestScore = -Infinity;
  for (
    let attempt = 0;
    attempt < 96 || (attempt < 1536 && !best?.quality.isExpert);
    attempt++
  ) {
    /** @type {Board} */
    const board = Array.from({ length: count }, (_, i) =>
      Array(TUBE_CAPACITY).fill(i),
    ).concat([[]]);
    /** @type {[number, number][]} */
    const moves = [];
    /** @type {number[]} */
    let last = [];
    for (let step = 0; step < 480 + Math.min(level, 100) * 16; step++) {
      /** @type {[number, number][]} */
      const pairs = [];
      for (let i = 0; i < board.length; i++)
        for (let j = 0; j < board.length; j++) {
          if (i === j || !board[i].length || board[j].length === TUBE_CAPACITY)
            continue;
          if (board[i].length > 1 && board[i].at(-1) !== board[i].at(-2))
            continue;
          if (last[0] === j && last[1] === i) continue;
          pairs.push([i, j]);
        }
      if (!pairs.length) break;
      const [i, j] = pairs[rand(pairs.length)];
      board[j].push(/** @type {number} */ (board[i].pop()));
      moves.push([j, i]);
      last = [i, j];
    }
    // Prefer buried colors, many color boundaries and few already-sorted stacks.
    let score = 0;
    for (const tube of board) {
      score += new Set(tube).size * 3;
      for (let i = 1; i < tube.length; i++)
        if (tube[i] !== tube[i - 1]) score += 5;
      if (isCompleteTube(tube)) score -= 30;
    }
    const quality = puzzleQuality(board);
    if (quality.isExpert) score += 10000;
    if (score > bestScore) {
      best = { board, solution: moves.reverse(), quality };
      bestScore = score;
    }
  }
  return /** @type {Puzzle} */ (best);
}
