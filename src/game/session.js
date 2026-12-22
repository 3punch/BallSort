// @ts-check
import {
  LIVES,
  isSolved,
  legalMoves,
  lifeClock,
  hasLost,
  moveCats,
} from "./rules.js";
import { nextHint, solve } from "./solver.js";
import { createPuzzle } from "../puzzle.js";

/**
 * The whole playable session as one serialisable value, driven by a pure
 * reducer. UI-only concerns (animation geometry, dialogs, audio) stay in React.
 *
 * @typedef {import("./rules.js").Board} Board
 * @typedef {import("./rules.js").ModeId} ModeId
 * @typedef {{ type: "moved", count: number, landing: number, shuffled: boolean }
 *   | { type: "rejected", tube: number }
 *   | { type: "life-lost", remaining: number }
 *   | { type: "hint", tone: "move"|"stuck"|"unknown"|"solved", undo?: number }
 *   | { type: "started" } | { type: "undone" }} SessionEvent
 * @typedef {{
 *   level: number, mode: ModeId, date: string, board: Board, history: Board[],
 *   seconds: number, spent: number, lifeLost: number, lastAction: number,
 *   buddyAll: boolean, selected: number|null, hint: number[], paused: boolean,
 *   portalPulse: number, event: (SessionEvent & { seq: number }) | null
 * }} Session
 * @typedef {{ type: "start", level: number, mode: ModeId, date: string }
 *   | { type: "tap", tube: number }
 *   | { type: "undo" } | { type: "tick" } | { type: "hint" }
 *   | { type: "pause", paused: boolean } | { type: "buddy", all: boolean }} SessionAction
 */

/** Undo history is capped so long sessions cannot exhaust storage. */
export const HISTORY_LIMIT = 500;
/** How far back the dead-end recovery advisor looks. */
export const RECOVERY_LOOKBACK = 120;

/** @param {number} level @returns {Board} */
export function boardFor(level) {
  return createPuzzle(level).board;
}

/**
 * @param {{ level: number, mode: ModeId, date: string, board?: Board }} init
 * @returns {Session}
 */
export function createSession({ level, mode, date, board }) {
  return {
    level,
    mode,
    date,
    board: board ?? boardFor(level),
    history: [],
    seconds: 0,
    spent: 0,
    lifeLost: 0,
    lastAction: 0,
    buddyAll: true,
    selected: null,
    hint: [],
    paused: false,
    portalPulse: 0,
    event: null,
  };
}

/**
 * Rehydrate a validated saved session (see validSession in progress.js).
 * @param {any} saved
 * @returns {Session}
 */
export function restoreSession(saved) {
  const base = createSession({
    level: saved.level,
    mode: saved.mode,
    date: saved.date,
    board: saved.board,
  });
  return syncLives({
    ...base,
    history: saved.history.slice(-HISTORY_LIMIT),
    seconds: saved.seconds,
    spent: saved.spent ?? saved.history.length,
    lifeLost: saved.lifeLost ?? 0,
    lastAction: saved.lastAction ?? 0,
    buddyAll: saved.buddyAll ?? true,
  }).state;
}

/** The persisted shape. Kept identical to the v2 storage format. */
/** @param {Session} s */
export function toSaved(s) {
  return {
    level: s.level,
    mode: s.mode,
    date: s.date,
    board: s.board,
    history: s.history,
    seconds: s.seconds,
    spent: s.spent,
    lifeLost: s.lifeLost,
    lastAction: s.lastAction,
    buddyAll: s.buddyAll,
  };
}

/** Derived, never stored. */
/** @param {Session} s */
export function status(s) {
  const won = isSolved(s.board);
  const life = lifeClock(s.seconds, s.lastAction, s.lifeLost);
  const lost = hasLost(s.mode, s.seconds, s.spent, won, life.used);
  return { won, life, lost, over: won || lost };
}

let seq = 0;
/** @param {Session} s @param {SessionEvent} event @returns {Session} */
function emit(s, event) {
  return { ...s, event: { ...event, seq: ++seq } };
}

/** Commit nine-lives timeouts that have elapsed. */
/** @param {Session} s */
function syncLives(s) {
  if (s.mode !== "lives" || isSolved(s.board)) return { state: s, lost: false };
  const life = lifeClock(s.seconds, s.lastAction, s.lifeLost);
  if (life.used <= s.lifeLost) return { state: s, lost: false };
  return {
    state: { ...s, lifeLost: life.used, lastAction: life.checkpoint },
    lost: true,
  };
}

/**
 * Number of undos that would return the player to a solvable position, or
 * null when none is found within the lookback window.
 * @param {Board[]} history
 */
export function recoveryDepth(history) {
  const floor = Math.max(0, history.length - RECOVERY_LOOKBACK);
  for (let i = history.length - 1; i >= floor; i--)
    if (solve(history[i], { maxNodes: 20000 }).status === "solvable")
      return history.length - i;
  return null;
}

/**
 * @param {Session} s
 * @param {SessionAction} action
 * @returns {Session}
 */
export function sessionReducer(s, action) {
  switch (action.type) {
    case "start":
      return emit(
        createSession({
          level: action.level,
          mode: action.mode,
          date: action.date,
        }),
        { type: "started" },
      );
    case "pause":
      return s.paused === action.paused ? s : { ...s, paused: action.paused };
    case "buddy":
      return { ...s, buddyAll: action.all };
    case "tick": {
      if (s.paused || status(s).over) return s;
      const { state, lost } = syncLives({ ...s, seconds: s.seconds + 1 });
      return lost
        ? emit(state, {
            type: "life-lost",
            remaining: LIVES - state.lifeLost,
          })
        : state;
    }
    case "undo": {
      if (!s.history.length || s.paused || status(s).over) return s;
      return emit(
        {
          ...s,
          board: s.history[s.history.length - 1],
          history: s.history.slice(0, -1),
          selected: null,
          hint: [],
        },
        { type: "undone" },
      );
    }
    case "hint": {
      if (s.paused || status(s).over) return s;
      const hint = nextHint(s.board);
      if (hint.kind === "move")
        return emit(
          { ...s, hint: hint.move, selected: hint.move[0] },
          { type: "hint", tone: "move" },
        );
      if (hint.kind === "stuck")
        return emit(
          { ...s, hint: [], selected: null },
          {
            type: "hint",
            tone: "stuck",
            undo: recoveryDepth(s.history) ?? undefined,
          },
        );
      // Budget exhausted: fall back to any productive legal move.
      const [fallback] = legalMoves(s.board, { useful: true });
      return fallback
        ? emit(
            { ...s, hint: fallback, selected: fallback[0] },
            { type: "hint", tone: "unknown" },
          )
        : emit({ ...s, hint: [] }, { type: "hint", tone: "stuck" });
    }
    case "tap": {
      const i = action.tube;
      if (s.paused || status(s).over || !s.board[i]) return s;
      if (s.selected === null)
        return s.board[i].length ? { ...s, selected: i, hint: [] } : s;
      if (s.selected === i) return { ...s, selected: null, hint: [] };
      const result = moveCats(s.board, s.selected, i, {
        mode: s.mode,
        buddyAll: s.buddyAll,
        spent: s.spent,
      });
      if (!result)
        return emit(
          { ...s, selected: s.board[i].length ? i : null, hint: [] },
          { type: "rejected", tube: i },
        );
      const life = lifeClock(s.seconds, s.lastAction, s.lifeLost);
      return emit(
        {
          ...s,
          board: result.board,
          history: [...s.history, s.board].slice(-HISTORY_LIMIT),
          spent: s.spent + 1,
          selected: null,
          hint: [],
          portalPulse: s.portalPulse + (result.shuffled ? 1 : 0),
          ...(s.mode === "lives"
            ? { lifeLost: life.used, lastAction: s.seconds }
            : {}),
        },
        {
          type: "moved",
          count: result.count,
          landing: result.landing,
          shuffled: result.shuffled,
        },
      );
    }
    default:
      return s;
  }
}
