// @ts-check
import { PRECISION_BUDGET, PORTAL_EVERY, LIVES } from "./game/rules.js";

// Rules live in ./game/rules.js; re-exported here for existing importers.
export { hasLost, modeRecordKey, moveCats, lifeClock } from "./game/rules.js";

/**
 * Declarative catalogue of selectable modes. Order is the display order.
 * `banner` renders the in-game rule reminder from live session numbers.
 * @typedef {{ spent: number, livesUsed: number }} BannerInput
 * @typedef {{ name: string, icon: string, tag: string, description: string,
 *   accent: string, short: string, particle: string, subtitle?: string,
 *   isNew?: boolean, banner: (s: BannerInput) => string }} ModeInfo
 * @type {Record<string, ModeInfo>}
 */
export const MODES = {
  classic: {
    name: "Classic lounge",
    icon: "✦",
    tag: "THE ORIGINAL",
    description: "Eight breeds. One spare tube. Your own rhythm.",
    accent: "#c9a2fa",
    short: "Find your flow",
    particle: "✧",
    banner: () => "",
  },
  rush: {
    name: "Midnight rush",
    icon: "ϟ",
    tag: "5 MINUTE SPRINT",
    description: "Sort the entire board before the five-minute countdown ends.",
    accent: "#f6b870",
    short: "Race the clock",
    particle: "ϟ",
    banner: () => "Beat the 5-minute clock",
  },
  precision: {
    name: "Perfect paws",
    icon: "◎",
    tag: "90 MOVES · NO REFUNDS",
    description:
      "Every move matters. Finish in 90 moves; undo does not refund your budget.",
    accent: "#9ed9bd",
    short: "Make every move count",
    particle: "✧",
    banner: ({ spent }) =>
      PRECISION_BUDGET - spent + " moves remaining · undo does not refund",
  },
  mystery: {
    name: "Peek-a-meow",
    icon: "☾",
    tag: "HIDDEN CATS",
    description:
      "Only the top cat is visible. Reveal the coats underneath as you play.",
    accent: "#b5b7ff",
    short: "A little hide & seek",
    particle: "☾",
    banner: () => "Only top cats are revealed · remember what you see",
  },
  portal: {
    name: "Portal party",
    icon: "◉",
    tag: "THE ROOM HAS A TWIST",
    description:
      "Every fourth successful move rotates all tubes three places. Follow your cats through the portals.",
    accent: "#e8a1df",
    subtitle: "A room that rearranges itself",
    short: "Follow the moving room",
    particle: "◉",
    isNew: true,
    banner: ({ spent }) =>
      PORTAL_EVERY -
      (spent % PORTAL_EVERY) +
      " moves until the next portal rotation",
  },
  buddy: {
    name: "Buddy lift",
    icon: "♧",
    tag: "BETTER TOGETHER",
    description:
      "Lift a matching top group in one move. Switch to Single lift whenever you need precise control.",
    accent: "#f1cd8e",
    subtitle: "Matching friends travel together",
    short: "Friends travel together",
    particle: "♧",
    isNew: true,
    banner: () => "Lift matching friends together — or choose a single cat",
  },
  lives: {
    name: "Nine lives",
    icon: "♡",
    tag: "20 SECONDS · 9 LIVES",
    description:
      "Make a move within 20 seconds to reset the clock. Every timeout costs a life. Undo and hints do not reset it.",
    accent: "#f19f9f",
    subtitle: "Keep your little heart beating",
    short: "Every second has a heartbeat",
    particle: "♡",
    isNew: true,
    banner: ({ livesUsed }) =>
      LIVES -
      livesUsed +
      " lives · a successful move resets the 20-second clock",
  },
};
