export const MODES = {
  classic: {
    name: "Classic lounge",
    icon: "✦",
    tag: "THE ORIGINAL",
    description: "Eight breeds. One spare tube. Your own rhythm.",
    accent: "#c9a2fa",
  },
  rush: {
    name: "Midnight rush",
    icon: "ϟ",
    tag: "5 MINUTE SPRINT",
    description: "Sort the entire board before the five-minute countdown ends.",
    accent: "#f6b870",
  },
  precision: {
    name: "Perfect paws",
    icon: "◎",
    tag: "90 MOVES · NO REFUNDS",
    description:
      "Every move matters. Finish in 90 moves; undo does not refund your budget.",
    accent: "#9ed9bd",
  },
  mystery: {
    name: "Peek-a-meow",
    icon: "☾",
    tag: "HIDDEN CATS",
    description:
      "Only the top cat is visible. Reveal the coats underneath as you play.",
    accent: "#b5b7ff",
  },
};
export function hasLost(mode, seconds, spent, won, livesUsed = 0) {
  if (won) return false;
  return (
    (mode === "rush" && seconds >= 300) ||
    (mode === "precision" && spent >= 90) ||
    (mode === "lives" && livesUsed >= 9)
  );
}
export function modeRecordKey(mode, level, date) {
  return mode === "daily" ? "daily:" + date : mode + ":" + level;
}

// Reordering tubes does not change the legal solution space.
export function moveCats(
  board,
  from,
  to,
  { mode = "classic", buddyAll = true, spent = 0 } = {},
) {
  if (
    from === to ||
    !board[from]?.length ||
    !board[to] ||
    board[to].length >= 4
  )
    return null;
  const cat = board[from].at(-1);
  if (board[to].length && board[to].at(-1) !== cat) return null;
  let count = 1;
  if (mode === "buddy" && buddyAll) {
    while (count < board[from].length && board[from].at(-1 - count) === cat)
      count++;
    count = Math.min(count, 4 - board[to].length);
  }
  const next = board.map((t) => [...t]);
  next[to].push(...next[from].splice(-count));
  const shuffled = mode === "portal" && (spent + 1) % 4 === 0;
  return {
    board: shuffled ? [...next.slice(3), ...next.slice(0, 3)] : next,
    count,
    landing: shuffled ? (to + board.length - 3) % board.length : to,
    shuffled,
  };
}
export function lifeClock(seconds, lastAction = 0, lost = 0) {
  const expired = Math.max(0, Math.floor((seconds - lastAction) / 20));
  const used = Math.min(9, lost + expired);
  return {
    used,
    checkpoint: lastAction + Math.min(9 - lost, expired) * 20,
    remaining: used >= 9 ? 0 : 20 - Math.max(0, (seconds - lastAction) % 20),
  };
}
Object.assign(MODES, {
  portal: {
    name: "Portal party",
    icon: "◉",
    tag: "THE ROOM HAS A TWIST",
    description:
      "Every fourth successful move rotates all tubes three places. Follow your cats through the portals.",
    accent: "#e8a1df",
    subtitle: "A room that rearranges itself",
  },
  buddy: {
    name: "Buddy lift",
    icon: "♧",
    tag: "BETTER TOGETHER",
    description:
      "Lift a matching top group in one move. Switch to Single lift whenever you need precise control.",
    accent: "#f1cd8e",
    subtitle: "Matching friends travel together",
  },
  lives: {
    name: "Nine lives",
    icon: "♡",
    tag: "20 SECONDS · 9 LIVES",
    description:
      "Make a move within 20 seconds to reset the clock. Every timeout costs a life. Undo and hints do not reset it.",
    accent: "#f19f9f",
    subtitle: "Keep your little heart beating",
  },
});
