// @ts-check
import { TOTAL_LEVELS } from "./catalog.js";
import {
  COLOR_COUNT,
  MODE_IDS,
  TUBE_CAPACITY,
  TUBE_COUNT,
} from "./game/rules.js";

/** Highest daily seed produced by dailySeed(). */
export const DAILY_LEVEL_MAX = 10000;

/**
 * @template T
 * @param {string} key
 * @param {T} fallback
 * @returns {any}
 */
export function readSaved(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
/** @param {string} key @param {unknown} value */
export function writeSaved(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Storage may be unavailable or full. */
  }
}
/** @param {unknown} board @returns {board is number[][]} */
export function validBoard(board) {
  if (!Array.isArray(board) || board.length !== TUBE_COUNT) return false;
  /** @type {number[]} */
  const counts = Array(COLOR_COUNT).fill(0);
  for (const tube of board) {
    if (!Array.isArray(tube) || tube.length > TUBE_CAPACITY) return false;
    for (const cat of tube) {
      if (!Number.isInteger(cat) || cat < 0 || cat >= COLOR_COUNT) return false;
      counts[cat]++;
    }
  }
  return counts.every((n) => n === TUBE_CAPACITY);
}
/** Validate untrusted saved data before it can reach the game. @param {any} s */
export function validSession(s) {
  return (
    !!s &&
    Number.isInteger(s.level) &&
    s.level > 0 &&
    (s.mode === "daily"
      ? s.level <= DAILY_LEVEL_MAX
      : s.level <= TOTAL_LEVELS) &&
    MODE_IDS.includes(s.mode) &&
    (s.mode !== "daily" || s.date === today()) &&
    (s.spent === undefined ||
      (Number.isInteger(s.spent) && s.spent >= s.history?.length)) &&
    (s.lifeLost === undefined ||
      (Number.isInteger(s.lifeLost) && s.lifeLost >= 0 && s.lifeLost <= 9)) &&
    (s.lastAction === undefined ||
      (Number.isInteger(s.lastAction) &&
        s.lastAction >= 0 &&
        s.lastAction <= s.seconds)) &&
    (s.buddyAll === undefined || typeof s.buddyAll === "boolean") &&
    validBoard(s.board) &&
    Number.isInteger(s.seconds) &&
    s.seconds >= 0 &&
    Array.isArray(s.history) &&
    s.history.length <= 10000 &&
    s.history.every(validBoard)
  );
}
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function dailySeed(date = today()) {
  let seed = 0;
  for (const c of date) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  return (seed % 9000) + 100;
}
/** @param {number} moves */
export function starsFor(moves) {
  return moves <= 65 ? 3 : moves <= 90 ? 2 : 1;
}
/**
 * @typedef {{ moves: number, seconds: number, stars: number }} WinRecord
 * @param {Record<string, WinRecord>} records
 * @param {string} key @param {number} moves @param {number} seconds
 * @returns {Record<string, WinRecord>}
 */
export function recordWin(records, key, moves, seconds) {
  const previous = records[key];
  return {
    ...records,
    [key]: {
      moves: Math.min(previous?.moves ?? Infinity, moves),
      seconds: Math.min(previous?.seconds ?? Infinity, seconds),
      stars: Math.max(previous?.stars ?? 0, starsFor(moves)),
    },
  };
}
/** @param {any} raw @returns {Record<string, WinRecord>} */
export function cleanRecords(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter(
      ([key, r]) =>
        /^((?:classic|rush|precision|mystery|portal|buddy|lives):\d+|daily:\d{4}-\d{2}-\d{2})$/.test(
          key,
        ) &&
        r &&
        Number.isInteger(r.moves) &&
        r.moves >= 0 &&
        Number.isInteger(r.seconds) &&
        r.seconds >= 0 &&
        Number.isInteger(r.stars) &&
        r.stars >= 1 &&
        r.stars <= 3,
    ),
  );
}
