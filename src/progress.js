import { TOTAL_LEVELS } from "./catalog.js";
export function readSaved(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}
export function writeSaved(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Storage may be unavailable or full. */
  }
}
export function validBoard(board) {
  if (!Array.isArray(board) || board.length !== 9) return false;
  const counts = Array(8).fill(0);
  for (const tube of board) {
    if (!Array.isArray(tube) || tube.length > 4) return false;
    for (const cat of tube) {
      if (!Number.isInteger(cat) || cat < 0 || cat > 7) return false;
      counts[cat]++;
    }
  }
  return counts.every((n) => n === 4);
}
export function validSession(s) {
  return (
    !!s &&
    Number.isInteger(s.level) &&
    s.level > 0 &&
    (s.mode === "daily" ? s.level <= 10000 : s.level <= TOTAL_LEVELS) &&
    [
      "classic",
      "daily",
      "rush",
      "precision",
      "mystery",
      "portal",
      "buddy",
      "lives",
    ].includes(s.mode) &&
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
export function starsFor(moves) {
  return moves <= 65 ? 3 : moves <= 90 ? 2 : 1;
}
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
