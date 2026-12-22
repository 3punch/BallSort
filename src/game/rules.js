// @ts-check
/**
 * Pure game rules shared by the UI, the solver, persistence and tests.
 * Nothing in this module touches the DOM, timers or storage.
 *
 * @typedef {number} CatKind      Integer 0..COLOR_COUNT-1
 * @typedef {CatKind[]} Tube      Bottom-to-top stack of cats
 * @typedef {Tube[]} Board
 * @typedef {"classic"|"daily"|"rush"|"precision"|"mystery"|"portal"|"buddy"|"lives"} ModeId
 * @typedef {{ mode?: ModeId, buddyAll?: boolean, spent?: number }} MoveOptions
 * @typedef {{ board: Board, count: number, landing: number, shuffled: boolean }} MoveResult
 */

export const TUBE_CAPACITY = 4;
export const COLOR_COUNT = 8;
export const TUBE_COUNT = COLOR_COUNT + 1;

/** Mode limits live in one place so UI copy, rules and tests cannot drift. */
export const RUSH_SECONDS = 300;
export const PRECISION_BUDGET = 90;
export const LIFE_SECONDS = 20;
export const LIVES = 9;
export const PORTAL_EVERY = 4;
export const PORTAL_SHIFT = 3;

/** @type {readonly ModeId[]} */
export const MODE_IDS = Object.freeze([
  "classic",
  "daily",
  "rush",
  "precision",
  "mystery",
  "portal",
  "buddy",
  "lives",
]);

/** @param {Tube} tube */
export function isCompleteTube(tube) {
  return tube.length === TUBE_CAPACITY && tube.every((cat) => cat === tube[0]);
}

/** A board is solved when every tube is empty or a complete single-breed stack. */
/** @param {Board} board */
export function isSolved(board) {
  return board.every((tube) => !tube.length || isCompleteTube(tube));
}

/** Length of the same-breed run at the top of a tube. */
/** @param {Tube} tube */
export function topRun(tube) {
  if (!tube.length) return 0;
  const cat = tube[tube.length - 1];
  let n = 1;
  while (n < tube.length && tube[tube.length - 1 - n] === cat) n++;
  return n;
}

/**
 * Apply one move. Returns null for illegal moves; never mutates its input.
 * Portal mode rotates tube positions; that permutation preserves solvability.
 * @param {Board} board
 * @param {number} from
 * @param {number} to
 * @param {MoveOptions} [options]
 * @returns {MoveResult|null}
 */
export function moveCats(
  board,
  from,
  to,
  { mode = "classic", buddyAll = true, spent = 0 } = {},
) {
  const source = board[from];
  const target = board[to];
  if (
    from === to ||
    !source?.length ||
    !target ||
    target.length >= TUBE_CAPACITY
  )
    return null;
  const cat = source[source.length - 1];
  if (target.length && target[target.length - 1] !== cat) return null;
  const count =
    mode === "buddy" && buddyAll
      ? Math.min(topRun(source), TUBE_CAPACITY - target.length)
      : 1;
  const next = board.map((tube) => [...tube]);
  next[to].push(...next[from].splice(-count));
  const shuffled = mode === "portal" && (spent + 1) % PORTAL_EVERY === 0;
  return {
    board: shuffled
      ? [...next.slice(PORTAL_SHIFT), ...next.slice(0, PORTAL_SHIFT)]
      : next,
    count,
    landing: shuffled ? (to + board.length - PORTAL_SHIFT) % board.length : to,
    shuffled,
  };
}

/**
 * Every legal [from, to] pair. Moves that cannot change the position class
 * (a complete or uniform tube into an empty tube) are excluded when `useful`.
 * @param {Board} board
 * @param {{ useful?: boolean }} [options]
 * @returns {[number, number][]}
 */
export function legalMoves(board, { useful = false } = {}) {
  /** @type {[number, number][]} */
  const moves = [];
  for (let i = 0; i < board.length; i++) {
    const a = board[i];
    if (!a.length) continue;
    const top = a[a.length - 1];
    const uniform = topRun(a) === a.length;
    for (let j = 0; j < board.length; j++) {
      if (i === j) continue;
      const b = board[j];
      if (b.length >= TUBE_CAPACITY) continue;
      if (b.length && b[b.length - 1] !== top) continue;
      if (useful && uniform && !b.length) continue;
      moves.push([i, j]);
    }
  }
  return moves;
}

/** @param {ModeId} mode @param {number} seconds @param {number} spent @param {boolean} won @param {number} [livesUsed] */
export function hasLost(mode, seconds, spent, won, livesUsed = 0) {
  if (won) return false;
  return (
    (mode === "rush" && seconds >= RUSH_SECONDS) ||
    (mode === "precision" && spent >= PRECISION_BUDGET) ||
    (mode === "lives" && livesUsed >= LIVES)
  );
}

/**
 * Nine-lives clock. Each full LIFE_SECONDS window without a move costs a life.
 * @param {number} seconds @param {number} [lastAction] @param {number} [lost]
 */
export function lifeClock(seconds, lastAction = 0, lost = 0) {
  const expired = Math.max(
    0,
    Math.floor((seconds - lastAction) / LIFE_SECONDS),
  );
  const used = Math.min(LIVES, lost + expired);
  return {
    used,
    checkpoint: lastAction + Math.min(LIVES - lost, expired) * LIFE_SECONDS,
    remaining:
      used >= LIVES
        ? 0
        : LIFE_SECONDS - Math.max(0, (seconds - lastAction) % LIFE_SECONDS),
  };
}

/** @param {ModeId} mode @param {number} level @param {string} date */
export function modeRecordKey(mode, level, date) {
  return mode === "daily" ? "daily:" + date : mode + ":" + level;
}
