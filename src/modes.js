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
export function hasLost(mode, seconds, spent, won) {
  if (won) return false;
  return (
    (mode === "rush" && seconds >= 300) || (mode === "precision" && spent >= 90)
  );
}
export function modeRecordKey(mode, level, date) {
  return mode === "daily" ? "daily:" + date : mode + ":" + level;
}
